import os
import numpy as np
from collections import defaultdict
import pandas as pd
import json
from scipy.stats import pearsonr
from scipy import stats
from datetime import datetime
from io import StringIO
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from django.http import HttpResponse, JsonResponse, FileResponse
from django.conf import settings
from django.contrib.auth.models import User
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import EquipmentDataset, Equipment
from .serializers import EquipmentDatasetSerializer, EquipmentSerializer, UserSerializer
import cloudinary_storage
import cloudinary


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            user = User.objects.create_user(
                username=request.data["username"],
                email=request.data.get("email", ""),
                password=request.data["password"],
            )
            return Response(
                {"message": "User created successfully"}, status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class EquipmentViewSet(viewsets.ModelViewSet):
    serializer_class = EquipmentDatasetSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = EquipmentDataset.objects.filter(user=self.request.user).order_by(
            "-uploaded_at"
        )
        # Only slice for the 'list' action (GET /api/datasets/)
        if self.action == "list":
            return queryset[:5]
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_destroy(self, instance):
        # Delete the file from Cloudinary/Storage when dataset is deleted
        if instance.file_path:
            instance.file_path.delete(save=False)
        instance.delete()

    @action(detail=True, methods=["post"])
    def upload_csv(self, request, pk=None):
        # 1. Retrieve the existing dataset instance using the ID from the URL
        dataset = self.get_object()

        print(f"DEBUG: upload_csv called. Files: {request.FILES.keys()}")
        print(f"DEBUG: Content-Type: {request.content_type}")

        if "file" not in request.FILES:
            return Response(
                {
                    "error": "No file provided",
                    "debug_files": list(request.FILES.keys()),
                    "debug_content_type": request.content_type,
                    "debug_data": request.data.keys()
                    if hasattr(request.data, "keys")
                    else "No data",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        csv_file = request.FILES['file']
        
        try:
            # Read the CSV into a DataFrame for analysis
            if hasattr(csv_file, 'seek'):
                csv_file.seek(0)
            df = pd.read_csv(csv_file)
            
            # RESET POINTER FOR CLOUDINARY UPLOAD
            if hasattr(csv_file, 'seek'):
                csv_file.seek(0)

            required_columns = [
                "Equipment Name",
                "Type",
                "Flowrate",
                "Pressure",
                "Temperature",
            ]
            missing_columns = [col for col in required_columns if col not in df.columns]
            if missing_columns:
                return Response(
                    {"error": f"Missing required columns: {missing_columns}"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            df = df.dropna(subset=required_columns)

            # Update dataset analytics in the database
            total_count = len(df)
            dataset.total_equipment = total_count
            dataset.avg_flowrate = float(df["Flowrate"].mean())
            dataset.avg_pressure = float(df["Pressure"].mean())
            dataset.avg_temperature = float(df["Temperature"].mean())

            # TRIGGERS CLOUDINARY UPLOAD:
            # Assigning the file directly to the FileField and calling save()
            # uses the Cloudinary storage engine defined in settings.py.
            dataset.file_path = csv_file
            dataset.save()

            # Create individual equipment records using bulk_create for efficiency
            equipment_list = []
            for _, row in df.iterrows():
                equipment_list.append(
                    Equipment(
                        dataset=dataset,
                        equipment_name=row["Equipment Name"],
                        equipment_type=row["Type"].lower().replace(" ", "_"),
                        flowrate=float(row["Flowrate"]),
                        pressure=float(row["Pressure"]),
                        temperature=float(row["Temperature"]),
                    )
                )

            Equipment.objects.bulk_create(equipment_list)

            # Generate distribution data for the frontend
            type_distribution = df["Type"].value_counts().to_dict()

            return Response(
                {
                    "message": f"Successfully updated dataset {dataset.id}",
                    "total_count": total_count,
                    "avg_flowrate": dataset.avg_flowrate,
                    "avg_pressure": dataset.avg_pressure,
                    "avg_temperature": dataset.avg_temperature,
                    "type_distribution": type_distribution,
                    "dataset_id": dataset.id,
                    # Returns the secure Cloudinary URL instead of a local path
                    "file_url": dataset.file_path.url,
                },
                status=status.HTTP_200_OK,
            )

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=["delete"])
    def delete_csv(self, request, pk=None):
        try:
            dataset = self.get_object()

            # 1. Delete the file from storage
            if dataset.file_path:
                dataset.file_path.delete(save=False)
                dataset.file_path = None

            # 2. Delete associated equipment records
            Equipment.objects.filter(dataset=dataset).delete()

            # 3. Reset dataset statistics
            dataset.total_equipment = 0
            dataset.avg_flowrate = 0.0
            dataset.avg_pressure = 0.0
            dataset.avg_temperature = 0.0
            dataset.save()

            return Response(
                {
                    "message": "CSV file and associated data deleted successfully",
                    "dataset_id": dataset.id,
                },
                status=status.HTTP_200_OK,
            )

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=["get"])
    def summary(self, request, pk=None):
        try:
            dataset = self.get_object()
            equipment = Equipment.objects.filter(dataset=dataset)

            # Check if equipment exists
            if not equipment.exists():
                return Response(
                    {"debug": "Dataset found, but no equipment records link to it."},
                    status=400,
                )

            summary_data = {
                "dataset_name": dataset.name,
                "uploaded_at": dataset.uploaded_at,
                "equipment": EquipmentSerializer(equipment, many=True).data,
            }
            return Response(summary_data)
        except Exception as e:
            # This will send the EXACT error message to Postman
            return Response({"error_type": str(type(e)), "message": str(e)}, status=500)

    @action(detail=True, methods=["get"])
    def generate_pdf(self, request, pk=None):
        try:
            dataset = EquipmentDataset.objects.get(id=pk, user=request.user)
            equipment = Equipment.objects.filter(dataset=dataset)

            # Create PDF response
            response = HttpResponse(content_type="application/pdf")
            response["Content-Disposition"] = (
                f'attachment; filename="equipment_report_{dataset.id}.pdf"'
            )

            # Create PDF
            p = canvas.Canvas(response, pagesize=letter)
            width, height = letter

            # Title
            p.setFont("Helvetica-Bold", 16)
            p.drawString(1 * inch, height - 1 * inch, f"Equipment Analysis Report")
            p.setFont("Helvetica", 12)
            p.drawString(1 * inch, height - 1.25 * inch, f"Dataset: {dataset.name}")
            p.drawString(
                1 * inch,
                height - 1.5 * inch,
                f"Uploaded: {dataset.uploaded_at.strftime('%Y-%m-%d %H:%M:%S')}",
            )

            # Summary section
            p.setFont("Helvetica-Bold", 14)
            p.drawString(1 * inch, height - 2 * inch, "Summary Statistics")
            p.setFont("Helvetica", 12)

            summary_y = height - 2.25 * inch
            p.drawString(
                1.5 * inch, summary_y, f"Total Equipment: {dataset.total_equipment}"
            )
            p.drawString(
                1.5 * inch,
                summary_y - 0.25 * inch,
                f"Average Flowrate: {dataset.avg_flowrate:.2f}",
            )
            p.drawString(
                1.5 * inch,
                summary_y - 0.5 * inch,
                f"Average Pressure: {dataset.avg_pressure:.2f}",
            )
            p.drawString(
                1.5 * inch,
                summary_y - 0.75 * inch,
                f"Average Temperature: {dataset.avg_temperature:.2f}",
            )

            # Equipment list
            p.setFont("Helvetica-Bold", 14)
            p.drawString(1 * inch, summary_y - 1.5 * inch, "Equipment List")
            p.setFont("Helvetica", 10)

            table_y = summary_y - 1.75 * inch
            headers = ["Name", "Type", "Flowrate", "Pressure", "Temperature"]
            col_widths = [2 * inch, 1.5 * inch, 1 * inch, 1 * inch, 1 * inch]

            # Draw headers
            x_pos = 1 * inch
            for i, header in enumerate(headers):
                p.drawString(x_pos, table_y, header)
                x_pos += col_widths[i]

            # Draw equipment data
            table_y -= 0.25 * inch
            for eq in equipment[:20]:  # Limit to first 20 for PDF
                x_pos = 1 * inch
                p.drawString(x_pos, table_y, eq.equipment_name[:20])
                x_pos += col_widths[0]
                p.drawString(x_pos, table_y, eq.equipment_type)
                x_pos += col_widths[1]
                p.drawString(x_pos, table_y, f"{eq.flowrate:.2f}")
                x_pos += col_widths[2]
                p.drawString(x_pos, table_y, f"{eq.pressure:.2f}")
                x_pos += col_widths[3]
                p.drawString(x_pos, table_y, f"{eq.temperature:.2f}")
                table_y -= 0.2 * inch

                if table_y < 1 * inch:
                    p.showPage()
                    p.setFont("Helvetica", 10)
                    table_y = height - 1 * inch

            p.showPage()
            p.save()

            return response

        except EquipmentDataset.DoesNotExist:
            return Response(
                {"error": "Dataset not found"}, status=status.HTTP_404_NOT_FOUND
            )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_user_history(request):
    datasets = EquipmentDataset.objects.filter(user=request.user).order_by(
        "-uploaded_at"
    )[:5]
    serializer = EquipmentDatasetSerializer(datasets, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_chart_data(request, dataset_id):
    try:
        dataset = EquipmentDataset.objects.get(id=dataset_id, user=request.user)
        equipment = Equipment.objects.filter(dataset=dataset)

        if not equipment.exists():
            return Response(
                {"error": "No equipment data found"}, status=status.HTTP_404_NOT_FOUND
            )

        # Extract data lists
        equipment_names = [eq.equipment_name for eq in equipment]
        flowrates = [eq.flowrate for eq in equipment]
        pressures = [eq.pressure for eq in equipment]
        temperatures = [eq.temperature for eq in equipment]
        types = [eq.equipment_type for eq in equipment]

        # 1. BASIC STATISTICS
        basic_stats = {
            "flowrate": {
                "min": min(flowrates),
                "max": max(flowrates),
                "mean": np.mean(flowrates),
                "median": np.median(flowrates),
                "std": np.std(flowrates),
                "q1": np.percentile(flowrates, 25),
                "q3": np.percentile(flowrates, 75),
            },
            "pressure": {
                "min": min(pressures),
                "max": max(pressures),
                "mean": np.mean(pressures),
                "median": np.median(pressures),
                "std": np.std(pressures),
                "q1": np.percentile(pressures, 25),
                "q3": np.percentile(pressures, 75),
            },
            "temperature": {
                "min": min(temperatures),
                "max": max(temperatures),
                "mean": np.mean(temperatures),
                "median": np.median(temperatures),
                "std": np.std(temperatures),
                "q1": np.percentile(temperatures, 25),
                "q3": np.percentile(temperatures, 75),
            },
        }

        # 2. EQUIPMENT TYPE DISTRIBUTION (Enhanced)
        type_distribution = defaultdict(int)
        type_flowrate_avg = defaultdict(list)
        type_pressure_avg = defaultdict(list)
        type_temp_avg = defaultdict(list)

        for eq in equipment:
            type_distribution[eq.equipment_type] += 1
            type_flowrate_avg[eq.equipment_type].append(eq.flowrate)
            type_pressure_avg[eq.equipment_type].append(eq.pressure)
            type_temp_avg[eq.equipment_type].append(eq.temperature)

        # Calculate averages per type
        type_analytics = []
        for eq_type in type_distribution.keys():
            type_analytics.append(
                {
                    "type": eq_type,
                    "count": type_distribution[eq_type],
                    "avg_flowrate": np.mean(type_flowrate_avg[eq_type])
                    if type_flowrate_avg[eq_type]
                    else 0,
                    "avg_pressure": np.mean(type_pressure_avg[eq_type])
                    if type_pressure_avg[eq_type]
                    else 0,
                    "avg_temperature": np.mean(type_temp_avg[eq_type])
                    if type_temp_avg[eq_type]
                    else 0,
                    "percentage": (type_distribution[eq_type] / len(equipment)) * 100,
                }
            )

        # 3. CORRELATION ANALYSIS
        try:
            flow_pressure_corr, _ = stats.pearsonr(flowrates, pressures)
            flow_temp_corr, _ = stats.pearsonr(flowrates, temperatures)
            pressure_temp_corr, _ = stats.pearsonr(pressures, temperatures)
        except:
            flow_pressure_corr = flow_temp_corr = pressure_temp_corr = 0

        correlations = {
            "flowrate_pressure": round(flow_pressure_corr, 3),
            "flowrate_temperature": round(flow_temp_corr, 3),
            "pressure_temperature": round(pressure_temp_corr, 3),
        }

        # 4. DATA FOR SPECIFIC CHARTS

        # a) Line/Bar Charts (individual equipment)
        equipment_chart_data = []
        for eq in equipment:
            equipment_chart_data.append(
                {
                    "equipment": eq.equipment_name,
                    "type": eq.equipment_type,
                    "flowrate": eq.flowrate,
                    "pressure": eq.pressure,
                    "temperature": eq.temperature,
                }
            )

        # b) Scatter Plot Data
        scatter_data = []
        for i in range(len(equipment)):
            scatter_data.append(
                {
                    "x": flowrates[i],  # Can be any parameter
                    "y": pressures[i],  # Can be any parameter
                    "equipment": equipment_names[i],
                    "type": types[i],
                    "temperature": temperatures[i],  # For color coding
                }
            )

        # c) Histogram/Bin Data
        def create_histogram_data(data, bins=10):
            hist, bin_edges = np.histogram(data, bins=bins)
            histogram_points = []
            for i in range(len(hist)):
                histogram_points.append(
                    {
                        "bin_start": float(bin_edges[i]),
                        "bin_end": float(bin_edges[i + 1]),
                        "count": int(hist[i]),
                    }
                )
            return histogram_points

        flowrate_histogram = create_histogram_data(flowrates)
        pressure_histogram = create_histogram_data(pressures)
        temperature_histogram = create_histogram_data(temperatures)

        # d) Time-series simulation (if no timestamp, use index)
        time_series_data = []
        for i, eq in enumerate(equipment):
            time_series_data.append(
                {
                    "index": i,
                    "time": f"Point {i + 1}",  # Simulated time
                    "flowrate": eq.flowrate,
                    "pressure": eq.pressure,
                    "temperature": eq.temperature,
                    "equipment": eq.equipment_name,
                }
            )

        # 5. ALERTS/ANOMALIES DETECTION
        # Simple threshold-based alerts
        alerts = []

        # Define thresholds (these could be configurable)
        FLOWRATE_THRESHOLD = 200
        PRESSURE_THRESHOLD = 30
        TEMPERATURE_THRESHOLD = 150

        for eq in equipment:
            if eq.flowrate > FLOWRATE_THRESHOLD:
                alerts.append(
                    {
                        "type": "warning",
                        "parameter": "flowrate",
                        "message": f"High flowrate detected in {eq.equipment_name}",
                        "value": eq.flowrate,
                        "threshold": FLOWRATE_THRESHOLD,
                    }
                )
            if eq.pressure > PRESSURE_THRESHOLD:
                alerts.append(
                    {
                        "type": "warning",
                        "parameter": "pressure",
                        "message": f"High pressure detected in {eq.equipment_name}",
                        "value": eq.pressure,
                        "threshold": PRESSURE_THRESHOLD,
                    }
                )
            if eq.temperature > TEMPERATURE_THRESHOLD:
                alerts.append(
                    {
                        "type": "warning",
                        "parameter": "temperature",
                        "message": f"High temperature detected in {eq.equipment_name}",
                        "value": eq.temperature,
                        "threshold": TEMPERATURE_THRESHOLD,
                    }
                )

        # 6. SUMMARY DATA
        summary = {
            "total_equipment": len(equipment),
            "unique_types": len(set(types)),
            "avg_flowrate": np.mean(flowrates),
            "avg_pressure": np.mean(pressures),
            "avg_temperature": np.mean(temperatures),
            "date_range": {
                "start": dataset.uploaded_at.strftime("%Y-%m-%d %H:%M"),
                "end": dataset.uploaded_at.strftime("%Y-%m-%d %H:%M"),
            },
        }

        # Compile all data
        dashboard_data = {
            "dataset_info": {
                "id": dataset.id,
                "name": dataset.name,
                "uploaded_at": dataset.uploaded_at,
                "total_records": len(equipment),
            },
            "summary": summary,
            "basic_statistics": basic_stats,
            "type_analytics": type_analytics,
            "correlations": correlations,
            "charts": {
                "equipment_data": equipment_chart_data,  # For bar/line charts
                "scatter_data": scatter_data,  # For scatter plots
                "histograms": {
                    "flowrate": flowrate_histogram,
                    "pressure": pressure_histogram,
                    "temperature": temperature_histogram,
                },
                "time_series": time_series_data,
                "type_distribution": [
                    {"type": t, "count": c} for t, c in type_distribution.items()
                ],
            },
            "alerts": alerts[:10],  # Limit to 10 most recent alerts
            "raw_data_preview": EquipmentSerializer(
                equipment[:20], many=True
            ).data,  # First 20 records
        }

        return Response(dashboard_data)

    except EquipmentDataset.DoesNotExist:
        return Response(
            {"error": "Dataset not found"}, status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def get_filtered_data(request, dataset_id):
    """
    Get filtered data based on criteria
    Example: Filter by equipment type or parameter ranges
    """
    try:
        dataset = EquipmentDataset.objects.get(id=dataset_id, user=request.user)
        equipment = Equipment.objects.filter(dataset=dataset)

        # Get filter criteria from request
        filters = request.data.get("filters", {})

        # Apply filters
        if "equipment_types" in filters:
            equipment = equipment.filter(equipment_type__in=filters["equipment_types"])

        if "flowrate_range" in filters:
            min_flow, max_flow = filters["flowrate_range"]
            equipment = equipment.filter(flowrate__gte=min_flow, flowrate__lte=max_flow)

        if "pressure_range" in filters:
            min_pres, max_pres = filters["pressure_range"]
            equipment = equipment.filter(pressure__gte=min_pres, pressure__lte=max_pres)

        if "temperature_range" in filters:
            min_temp, max_temp = filters["temperature_range"]
            equipment = equipment.filter(
                temperature__gte=min_temp, temperature__lte=max_temp
            )

        # Return filtered data
        serializer = EquipmentSerializer(equipment, many=True)
        return Response({"count": equipment.count(), "results": serializer.data})

    except EquipmentDataset.DoesNotExist:
        return Response(
            {"error": "Dataset not found"}, status=status.HTTP_404_NOT_FOUND
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_comparison_data(request):
    """
    Compare multiple datasets
    """
    # Get the last 3 datasets for the user
    datasets = EquipmentDataset.objects.filter(user=request.user).order_by(
        "-uploaded_at"
    )[:3]

    comparison_data = []

    for dataset in datasets:
        # Get equipment for THIS specific dataset
        equipment = Equipment.objects.filter(dataset=dataset)

        # Calculate type distribution for this specific dataset
        type_dist = {}
        for eq in equipment:
            eq_type = eq.equipment_type
            type_dist[eq_type] = type_dist.get(eq_type, 0) + 1

        flowrates = [eq.flowrate for eq in equipment]
        pressures = [eq.pressure for eq in equipment]
        temperatures = [eq.temperature for eq in equipment]

        comparison_data.append(
            {
                "dataset_id": dataset.id,
                "dataset_name": dataset.name,
                "upload_date": dataset.uploaded_at,
                "total_equipment": dataset.total_equipment,
                "avg_flowrate": np.mean(flowrates) if flowrates else 0,
                "avg_pressure": np.mean(pressures) if pressures else 0,
                "avg_temperature": np.mean(temperatures) if temperatures else 0,
                "type_distribution": type_dist,
            }
        )

    return Response(comparison_data)
