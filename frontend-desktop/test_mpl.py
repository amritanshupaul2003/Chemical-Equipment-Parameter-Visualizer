
print("Importing matplotlib...")
import matplotlib
print(f"Matplotlib version: {matplotlib.__version__}")
try:
    print("Setting backend to Qt5Agg...")
    matplotlib.use("Qt5Agg")
    print("Importing FigureCanvasQTAgg...")
    from matplotlib.backends.backend_qt5agg import FigureCanvasQTAgg as FigureCanvas
    print("FigureCanvasQTAgg imported successfully")
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
