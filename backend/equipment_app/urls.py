# backend/equipment_app/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import EquipmentViewSet, RegisterView, get_user_history, get_chart_data, get_filtered_data, get_comparison_data

router = DefaultRouter(trailing_slash=False)
router.register(r'datasets', EquipmentViewSet, basename='dataset')

urlpatterns = [
    path('', include(router.urls)),
    path('register', RegisterView.as_view(), name='register'),
    path('token', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh', TokenRefreshView.as_view(), name='token_refresh'),
    path('history', get_user_history, name='user_history'),
    path('dashboard-data/<int:dataset_id>', get_chart_data, name='chart_data'),
    path('filter-data/<int:dataset_id>', get_filtered_data, name='filtered_data'),
    path('compare', get_comparison_data, name='comparison_data'),
]