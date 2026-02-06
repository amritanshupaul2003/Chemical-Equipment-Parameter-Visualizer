from PyQt6.QtWidgets import (
    QMainWindow,
    QWidget,
    QVBoxLayout,
    QHBoxLayout,
    QTabWidget,
    QPushButton,
    QLabel,
    QFrame,
)
from PyQt6.QtCore import Qt, pyqtSignal
from PyQt6.QtGui import QFont
from ui.dataset_view import DatasetView
from ui.analytics_view import AnalyticsView


class DashboardWindow(QMainWindow):
    dataset_selected = pyqtSignal(int)

    def __init__(self, api_client):
        super().__init__()
        self.api_client = api_client
        self.init_ui()

    def init_ui(self):
        self.setWindowTitle("Chemical Equipment Parameter Visualizer - Dashboard")
        self.setGeometry(100, 100, 1200, 800)

        # Central widget
        central_widget = QWidget()
        self.setCentralWidget(central_widget)

        # Main layout
        main_layout = QVBoxLayout()
        central_widget.setLayout(main_layout)

        # Header
        header_layout = QHBoxLayout()

        title_label = QLabel("Dashboard")
        title_label.setFont(QFont("Arial", 18, QFont.Weight.Bold))
        header_layout.addWidget(title_label)

        header_layout.addStretch()

        # Logout button
        self.logout_button = QPushButton("Logout")
        self.logout_button.setFixedWidth(100)
        self.logout_button.clicked.connect(self.logout)
        header_layout.addWidget(self.logout_button)

        main_layout.addLayout(header_layout)

        # Separator
        separator = QFrame()
        separator.setFrameShape(QFrame.Shape.HLine)
        separator.setFrameShadow(QFrame.Shadow.Sunken)
        main_layout.addWidget(separator)

        # Tab widget
        self.tab_widget = QTabWidget()
        self.tab_widget.setTabPosition(QTabWidget.TabPosition.North)

        # Dataset view tab
        self.dataset_view = DatasetView(self.api_client)
        self.dataset_view.dataset_selected.connect(self.on_dataset_selected)
        self.tab_widget.addTab(self.dataset_view, "Datasets")

        # Analytics view tab
        self.analytics_view = AnalyticsView(self.api_client)
        self.tab_widget.addTab(self.analytics_view, "Analytics")

        main_layout.addWidget(self.tab_widget)

        # Status bar
        self.status_bar = self.statusBar()
        self.status_bar.showMessage("Ready")

    def on_dataset_selected(self, dataset_id):
        self.analytics_view.load_dataset(dataset_id)
        self.tab_widget.setCurrentIndex(1)  # Switch to Analytics tab
        self.status_bar.showMessage(f"Loaded dataset {dataset_id}")

    def logout(self):
        self.api_client.token = None
        self.api_client.session.headers.pop("Authorization", None)
        self.close()

        # Show login window again
        from main import ChemicalEquipmentApp

        app = ChemicalEquipmentApp()
        app.show_login()
        app.run()
