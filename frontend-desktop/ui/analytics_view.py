from PyQt6.QtWidgets import (
    QWidget,
    QVBoxLayout,
    QHBoxLayout,
    QLabel,
    QScrollArea,
    QFrame,
    QPushButton,
    QMessageBox,
)
from PyQt6.QtCore import Qt
from PyQt6.QtGui import QFont
import matplotlib

matplotlib.use("QtAgg")  # Use QtAgg for PyQt6/PySide6
from matplotlib.backends.backend_qtagg import FigureCanvasQTAgg as FigureCanvas
from matplotlib.figure import Figure
import matplotlib.pyplot as plt
import numpy as np


class AnalyticsView(QWidget):
    def __init__(self, api_client):
        super().__init__()
        self.api_client = api_client
        self.current_dataset_id = None
        self.dashboard_data = None
        self.init_ui()

    def init_ui(self):
        layout = QVBoxLayout()
        layout.setSpacing(15)

        # Header
        header_layout = QHBoxLayout()

        title_label = QLabel("Analytics")
        title_label.setFont(QFont("Arial", 14, QFont.Weight.Bold))
        header_layout.addWidget(title_label)

        header_layout.addStretch()

        # Refresh button
        self.refresh_button = QPushButton("Refresh Data")
        self.refresh_button.clicked.connect(self.refresh_data)
        header_layout.addWidget(self.refresh_button)

        layout.addLayout(header_layout)

        # Separator
        separator = QFrame()
        separator.setFrameShape(QFrame.Shape.HLine)
        separator.setFrameShadow(QFrame.Shadow.Sunken)
        layout.addWidget(separator)

        # Scroll area for content
        scroll_area = QScrollArea()
        scroll_area.setWidgetResizable(True)
        scroll_area.setHorizontalScrollBarPolicy(Qt.ScrollBarPolicy.ScrollBarAsNeeded)
        scroll_area.setVerticalScrollBarPolicy(Qt.ScrollBarPolicy.ScrollBarAsNeeded)

        # Content widget
        self.content_widget = QWidget()
        self.content_layout = QVBoxLayout(self.content_widget)
        self.content_layout.setSpacing(20)

        # Dataset info
        self.dataset_info_label = QLabel("No dataset selected")
        self.dataset_info_label.setFont(QFont("Arial", 12))
        self.dataset_info_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.content_layout.addWidget(self.dataset_info_label)

        # Statistics section
        self.stats_frame = QFrame()
        self.stats_frame.setFrameStyle(QFrame.Shape.Box)
        self.stats_layout = QVBoxLayout(self.stats_frame)

        stats_title = QLabel("Statistics")
        stats_title.setFont(QFont("Arial", 12, QFont.Weight.Bold))
        self.stats_layout.addWidget(stats_title)

        self.stats_label = QLabel("No data available")
        self.stats_label.setWordWrap(True)
        self.stats_layout.addWidget(self.stats_label)

        self.content_layout.addWidget(self.stats_frame)

        # Charts section
        self.charts_frame = QFrame()
        self.charts_frame.setFrameStyle(QFrame.Shape.Box)
        self.charts_layout = QVBoxLayout(self.charts_frame)

        charts_title = QLabel("Visualizations")
        charts_title.setFont(QFont("Arial", 12, QFont.Weight.Bold))
        self.charts_layout.addWidget(charts_title)

        # Matplotlib figure
        self.figure = Figure(figsize=(12, 8))
        self.canvas = FigureCanvas(self.figure)
        self.charts_layout.addWidget(self.canvas)

        self.content_layout.addWidget(self.charts_frame)

        # Add stretch to push content to top
        self.content_layout.addStretch()

        scroll_area.setWidget(self.content_widget)
        layout.addWidget(scroll_area)

        self.setLayout(layout)

        # Initially hide frames
        self.stats_frame.hide()
        self.charts_frame.hide()

    def load_dataset(self, dataset_id):
        self.current_dataset_id = dataset_id
        self.refresh_data()

    def refresh_data(self):
        if not self.current_dataset_id:
            return

        self.dashboard_data = self.api_client.get_dashboard_data(self.current_dataset_id)

        if self.dashboard_data:
            self.display_data()
        else:
            self.show_error("Failed to load dashboard data")

    def display_data(self):
        if not self.dashboard_data:
            return

        # Update dataset info
        dataset_name = self.dashboard_data.get(
            "dataset_name", f"Dataset {self.current_dataset_id}"
        )
        self.dataset_info_label.setText(f"Analytics for: {dataset_name}")

        # Display statistics
        self.display_statistics()

        # Display charts
        self.display_charts()

        # Show frames
        self.stats_frame.show()
        self.charts_frame.show()

    def display_statistics(self):
        # Backend structure:
        # "summary": {"total_equipment": ...}
        # "basic_statistics": {"flowrate": {...}, ...}
        
        summary = self.dashboard_data.get("summary", {})
        basic_stats = self.dashboard_data.get("basic_statistics", {})
        
        if not summary and not basic_stats:
            self.stats_label.setText("No statistics available")
            return

        stats_text = []

        # Basic stats
        if "total_equipment" in summary:
            stats_text.append(f"Total Equipment: {summary['total_equipment']}")
            stats_text.append(f"Avg Flowrate: {summary.get('avg_flowrate', 0):.2f}")
            stats_text.append(f"Avg Pressure: {summary.get('avg_pressure', 0):.2f}")
            stats_text.append(f"Avg Temperature: {summary.get('avg_temperature', 0):.2f}")

        # Parameter stats
        if basic_stats:
            stats_text.append("\n<b>Parameter Statistics:</b>")
            for param, details in basic_stats.items():
                stats_text.append(f"\n  {param.title()}:")
                if isinstance(details, dict):
                    stats_text.append(f"    Min: {details.get('min', 0):.2f}")
                    stats_text.append(f"    Max: {details.get('max', 0):.2f}")
                    stats_text.append(f"    Mean: {details.get('mean', 0):.2f}")
                    stats_text.append(f"    Std Dev: {details.get('std', 0):.2f}")

        self.stats_label.setText("\n".join(stats_text))

    def display_charts(self):
        self.figure.clear()

        # Backend keys: "charts" -> "histograms", "scatter_data"
        charts_data = self.dashboard_data.get("charts", {})
        
        histograms = charts_data.get("histograms", {})
        scatter_data = charts_data.get("scatter_data", [])
        
        # We will plot:
        # 1. Flowrate Histogram
        # 2. Pressure Histogram
        # 3. Temperature Histogram
        # 4. Scatter Plot (Flowrate vs Pressure)

        # Create subplots (2x2)
        rows = 2
        cols = 2
        
        # 1. Flowrate Histogram
        ax1 = self.figure.add_subplot(rows, cols, 1)
        self.plot_histogram_from_bins(ax1, histograms.get("flowrate", []), "Flowrate Distribution", "Flowrate")

        # 2. Pressure Histogram
        ax2 = self.figure.add_subplot(rows, cols, 2)
        self.plot_histogram_from_bins(ax2, histograms.get("pressure", []), "Pressure Distribution", "Pressure")

        # 3. Temperature Histogram
        ax3 = self.figure.add_subplot(rows, cols, 3)
        self.plot_histogram_from_bins(ax3, histograms.get("temperature", []), "Temperature Distribution", "Temperature")

        # 4. Scatter Plot
        ax4 = self.figure.add_subplot(rows, cols, 4)
        self.plot_scatter_data(ax4, scatter_data, "Flowrate vs Pressure")

        self.figure.tight_layout()
        self.canvas.draw()

    def plot_histogram_from_bins(self, ax, bin_data, title, xlabel):
        # bin_data is list of dicts: {'bin_start': x, 'bin_end': y, 'count': z}
        if not bin_data:
            ax.text(0.5, 0.5, "No data", ha="center", va="center", transform=ax.transAxes)
            return

        # Construct bars
        # width = bin_end - bin_start
        # center = bin_start + width/2
        
        centers = []
        heights = []
        widths = []
        
        for b in bin_data:
            start = b.get("bin_start", 0)
            end = b.get("bin_end", 0)
            count = b.get("count", 0)
            
            width = end - start
            center = start + width / 2
            
            centers.append(center)
            heights.append(count)
            widths.append(width * 0.9) # Small gap
            
        ax.bar(centers, heights, width=widths, alpha=0.7, color="skyblue", edgecolor="black")
        ax.set_title(title)
        ax.set_xlabel(xlabel)
        ax.set_ylabel("Frequency")
        ax.grid(True, alpha=0.3)

    def plot_scatter_data(self, ax, data, title):
        # data is list of dicts with 'x', 'y', etc.
        # Check backend scatter_data structure: {'x': flow, 'y': press, ...}
        
        if not data:
            ax.text(0.5, 0.5, "No data", ha="center", va="center", transform=ax.transAxes)
            return
            
        x_vals = [d.get("x", 0) for d in data]
        y_vals = [d.get("y", 0) for d in data]
        
        ax.scatter(x_vals, y_vals, alpha=0.6, color="coral")
        ax.set_title(title)
        ax.set_xlabel("Flowrate") # Based on backend assumption x=flow
        ax.set_ylabel("Pressure") # Based on backend assumption y=pres
        ax.grid(True, alpha=0.3)

    def show_no_charts(self):
        ax = self.figure.add_subplot(111)
        ax.text(
            0.5,
            0.5,
            "No charts available",
            ha="center",
            va="center",
            transform=ax.transAxes,
        )
        self.canvas.draw()

    def show_error(self, message):
        self.dataset_info_label.setText(f"Error: {message}")
        self.stats_frame.hide()
        self.charts_frame.hide()
