from PyQt6.QtWidgets import (
    QWidget,
    QVBoxLayout,
    QHBoxLayout,
    QTableWidget,
    QTableWidgetItem,
    QPushButton,
    QLabel,
    QHeaderView,
    QFileDialog,
    QMessageBox,
    QInputDialog,
    QFrame,
)
from PyQt6.QtCore import pyqtSignal, Qt
from PyQt6.QtGui import QFont


class DatasetView(QWidget):
    dataset_selected = pyqtSignal(int)

    def __init__(self, api_client):
        super().__init__()
        self.api_client = api_client
        self.datasets = []
        self.init_ui()
        self.load_datasets()

    def init_ui(self):
        layout = QVBoxLayout()
        layout.setSpacing(15)

        # Header with title and add button
        header_layout = QHBoxLayout()

        title_label = QLabel("Datasets")
        title_label.setFont(QFont("Arial", 14, QFont.Weight.Bold))
        header_layout.addWidget(title_label)

        header_layout.addStretch()

        # Add dataset button
        self.add_dataset_button = QPushButton("Add Dataset")
        self.add_dataset_button.clicked.connect(self.add_dataset)
        header_layout.addWidget(self.add_dataset_button)

        # Refresh button
        self.refresh_button = QPushButton("Refresh")
        self.refresh_button.clicked.connect(self.load_datasets)
        header_layout.addWidget(self.refresh_button)

        layout.addLayout(header_layout)

        # Separator
        separator = QFrame()
        separator.setFrameShape(QFrame.Shape.HLine)
        separator.setFrameShadow(QFrame.Shadow.Sunken)
        layout.addWidget(separator)

        # Dataset table
        self.dataset_table = QTableWidget()
        self.dataset_table.setColumnCount(4)
        self.dataset_table.setHorizontalHeaderLabels(["ID", "Name", "File", "Actions"])

        # Configure table
        header = self.dataset_table.horizontalHeader()
        header.setSectionResizeMode(0, QHeaderView.ResizeMode.ResizeToContents)  # ID
        header.setSectionResizeMode(1, QHeaderView.ResizeMode.Stretch)  # Name
        header.setSectionResizeMode(2, QHeaderView.ResizeMode.Stretch)  # File
        header.setSectionResizeMode(3, QHeaderView.ResizeMode.ResizeToContents)  # Actions

        self.dataset_table.setAlternatingRowColors(True)
        self.dataset_table.setSelectionBehavior(
            QTableWidget.SelectionBehavior.SelectRows
        )
        self.dataset_table.setEditTriggers(QTableWidget.EditTrigger.NoEditTriggers)

        layout.addWidget(self.dataset_table)

        # Status label
        self.status_label = QLabel("")
        self.status_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        layout.addWidget(self.status_label)

        self.setLayout(layout)

    def load_datasets(self):
        self.datasets = self.api_client.get_datasets()
        self.populate_table()

        if self.datasets:
            self.status_label.setText(f"Loaded {len(self.datasets)} datasets")
            self.status_label.setStyleSheet("color: green;")
        else:
            self.status_label.setText("No datasets found")
            self.status_label.setStyleSheet("color: orange;")

    def populate_table(self):
        self.dataset_table.setRowCount(len(self.datasets))

        for row, dataset in enumerate(self.datasets):
            # ID
            self.dataset_table.setItem(
                row, 0, QTableWidgetItem(str(dataset.get("id", "")))
            )

            # Name
            self.dataset_table.setItem(
                row, 1, QTableWidgetItem(dataset.get("name", ""))
            )

            # File path
            file_path = dataset.get("file_path", "")
            if file_path:
                file_name = (
                    file_path.split("/")[-1]
                    if "/" in file_path
                    else file_path.split("\\")[-1]
                )
            else:
                file_name = "No file"
            self.dataset_table.setItem(row, 2, QTableWidgetItem(file_name))

            # Actions
            actions_widget = QWidget()
            actions_layout = QHBoxLayout()
            actions_layout.setContentsMargins(5, 2, 5, 2)
            actions_layout.setSpacing(5)

            # View button
            view_button = QPushButton("View")
            view_button.setFixedWidth(50)
            view_button.clicked.connect(lambda checked, d=dataset: self.view_dataset(d))
            actions_layout.addWidget(view_button)

            # Upload button
            upload_button = QPushButton("Upload")
            upload_button.setFixedWidth(50)
            upload_button.clicked.connect(
                lambda checked, d=dataset: self.upload_file(d)
            )
            actions_layout.addWidget(upload_button)

            # Delete button
            delete_button = QPushButton("Delete")
            delete_button.setFixedWidth(50)
            delete_button.setStyleSheet("QPushButton { background-color: #ff6b6b; }")
            delete_button.clicked.connect(
                lambda checked, d=dataset: self.delete_dataset(d)
            )
            actions_layout.addWidget(delete_button)

            actions_widget.setLayout(actions_layout)
            self.dataset_table.setCellWidget(row, 3, actions_widget)

    def add_dataset(self):
        name, ok = QInputDialog.getText(self, "Add Dataset", "Enter dataset name:")
        if ok and name.strip():
            dataset = self.api_client.create_dataset(name.strip())
            if dataset:
                self.load_datasets()
                self.status_label.setText(f'Dataset "{name}" created successfully')
                self.status_label.setStyleSheet("color: green;")
            else:
                self.status_label.setText("Failed to create dataset")
                self.status_label.setStyleSheet("color: red;")

    def view_dataset(self, dataset):
        dataset_id = dataset.get("id")
        if dataset_id:
            self.dataset_selected.emit(dataset_id)

    def upload_file(self, dataset):
        file_path, _ = QFileDialog.getOpenFileName(
            self, "Select CSV file", "", "CSV files (*.csv);;All files (*.*)"
        )

        if file_path:
            dataset_id = dataset.get("id")
            if self.api_client.upload_csv(dataset_id, file_path):
                self.load_datasets()
                self.status_label.setText("File uploaded successfully")
                self.status_label.setStyleSheet("color: green;")
            else:
                self.status_label.setText("Failed to upload file")
                self.status_label.setStyleSheet("color: red;")

    def delete_dataset(self, dataset):
        reply = QMessageBox.question(
            self,
            "Delete Dataset",
            f'Are you sure you want to delete "{dataset.get("name", "")}"?',
            QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
            QMessageBox.StandardButton.No,
        )

        if reply == QMessageBox.StandardButton.Yes:
            dataset_id = dataset.get("id")
            if self.api_client.delete_dataset(dataset_id):
                self.load_datasets()
                self.status_label.setText("Dataset deleted successfully")
                self.status_label.setStyleSheet("color: green;")
            else:
                self.status_label.setText("Failed to delete dataset")
                self.status_label.setStyleSheet("color: red;")
