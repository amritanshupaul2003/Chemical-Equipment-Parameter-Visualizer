import requests
import json
from typing import Optional, Dict, Any, List


class APIClient:
    def __init__(self, base_url: str = "http://localhost:8000/api"):
        self.base_url = base_url
        self.session = requests.Session()
        self.token = None

    def _set_auth_header(self):
        if self.token:
            self.session.headers.update({"Authorization": f"Bearer {self.token}"})

    def login(self, username: str, password: str) -> bool:
        print(f"DEBUG: Attempting login for user: {username}")
        try:
            # Endpoint is /token for JWT pair
            url = f"{self.base_url}/token"
            print(f"DEBUG: POST {url}")
            response = self.session.post(
                url,
                json={"username": username, "password": password},
            )
            print(f"DEBUG: Status Code: {response.status_code}")
            print(f"DEBUG: Response: {response.text}")
            
            if response.status_code == 200:
                data = response.json()
                self.token = data.get("access")
                self._set_auth_header()
                print("DEBUG: Login successful")
                return True
            print("DEBUG: Login failed")
            return False
        except requests.RequestException as e:
            print(f"DEBUG: Login Request Exception: {e}")
            return False

    def register(self, username: str, email: str, password: str) -> bool:
        print(f"DEBUG: Attempting register for user: {username}")
        try:
            # Endpoint is /register
            url = f"{self.base_url}/register"
            print(f"DEBUG: POST {url}")
            response = self.session.post(
                url,
                json={"username": username, "email": email, "password": password},
            )
            print(f"DEBUG: Status Code: {response.status_code}")
            print(f"DEBUG: Response: {response.text}")

            return response.status_code == 201
        except requests.RequestException as e:
            print(f"DEBUG: Register Request Exception: {e}")
            return False

    def get_datasets(self) -> List[Dict[str, Any]]:
        try:
            url = f"{self.base_url}/datasets"
            print(f"DEBUG: GET {url}")
            response = self.session.get(url)
            print(f"DEBUG: Status: {response.status_code}")
            if response.status_code == 200:
                return response.json()
            return []
        except requests.RequestException as e:
            print(f"DEBUG: Get Datasets Error: {e}")
            return []

    def create_dataset(self, name: str) -> Optional[Dict[str, Any]]:
        print(f"DEBUG: Creating dataset '{name}'")
        try:
            url = f"{self.base_url}/datasets"
            print(f"DEBUG: POST {url}")
            response = self.session.post(
                url, json={"name": name}
            )
            print(f"DEBUG: Status: {response.status_code}")
            print(f"DEBUG: Response: {response.text}")
            
            if response.status_code == 201:
                return response.json()
            return None
        except requests.RequestException as e:
            print(f"DEBUG: Create Dataset Error: {e}")
            return None

    def upload_csv(self, dataset_id: int, file_path: str) -> bool:
        print(f"DEBUG: Uploading CSV to dataset {dataset_id}")
        try:
            with open(file_path, "rb") as f:
                files = {"file": f}
                url = f"{self.base_url}/datasets/{dataset_id}/upload_csv"
                print(f"DEBUG: POST {url}")
                response = self.session.post(
                    url, files=files
                )
                print(f"DEBUG: Status: {response.status_code}")
                # print(f"DEBUG: Response: {response.text}") # Can be large
            return response.status_code == 200
        except (requests.RequestException, FileNotFoundError) as e:
            print(f"DEBUG: Upload Error: {e}")
            return False

    def get_dataset_details(self, dataset_id: int) -> Optional[Dict[str, Any]]:
        try:
            response = self.session.get(f"{self.base_url}/datasets/{dataset_id}")
            if response.status_code == 200:
                return response.json()
            return None
        except requests.RequestException:
            return None

    def get_dashboard_data(self, dataset_id: int) -> Optional[Dict[str, Any]]:
        try:
            # Note: The dashboard-data endpoint is defined in urls.py independently of the router
            # path('dashboard-data/<int:dataset_id>', get_chart_data, name='chart_data'),
            url = f"{self.base_url}/dashboard-data/{dataset_id}" 
            # Original was: f"{self.base_url}/datasets/{dataset_id}/dashboard/" which seems wrong based on backend urls.py
            # Checked backend/equipment_app/urls.py: path('dashboard-data/<int:dataset_id>', get_chart_data, name='chart_data')
            
            response = self.session.get(url)
            if response.status_code == 200:
                return response.json()
            else:
                print(f"DEBUG: Dashboard data failed {response.status_code}: {response.text}")
            return None
        except requests.RequestException as e:
             print(f"DEBUG: Dashboard Request Error: {e}")
             return None

    def delete_dataset(self, dataset_id: int) -> bool:
        try:
            response = self.session.delete(f"{self.base_url}/datasets/{dataset_id}")
            return response.status_code == 204
        except requests.RequestException:
            return False
