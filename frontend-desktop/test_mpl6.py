
print("Importing matplotlib...")
import matplotlib
import sys
try:
    print("Setting backend to QtAgg (PyQt6)...")
    matplotlib.use("QtAgg") # Should pick up PyQt6 if installed
    
    print("Importing FigureCanvasQTAgg...")
    from matplotlib.backends.backend_qtagg import FigureCanvasQTAgg as FigureCanvas
    
    from PyQt6.QtWidgets import QApplication, QMainWindow, QVBoxLayout, QWidget
    
    app = QApplication(sys.argv)
    window = QMainWindow()
    central = QWidget()
    layout = QVBoxLayout(central)
    
    import matplotlib.pyplot as plt
    fig = plt.Figure()
    ax = fig.add_subplot(111)
    ax.plot([1, 2, 3], [1, 2, 3])
    
    canvas = FigureCanvas(fig)
    layout.addWidget(canvas)
    
    window.setCentralWidget(central)
    window.show()
    print("Matplotlib+PyQt6 initialized successfully")
    # sys.exit(app.exec()) # Don't block
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
