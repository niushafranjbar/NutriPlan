from django.urls import path

from .views import (
    UserProfileView,
    UserRegistrationView,
    UserLoginView,
    MealEntryView,
    MealEntryDetailView,
    WeightEntryView,
    WeightEntryDetailView,
    RestaurantSearchView,
    AnalyticsEventView,
    AdminDashboardStatsView,
)

urlpatterns = [
    path('profile/', UserProfileView.as_view(), name='user-profile'),

    path('login/', UserLoginView.as_view(), name='api-login'),
    path('register/', UserRegistrationView.as_view(), name='api-register'),

    path('meals/', MealEntryView.as_view(), name='meal-list-create'),
    path('meals/<int:pk>/', MealEntryDetailView.as_view(), name='meal-delete'),

    path('weights/', WeightEntryView.as_view(), name='weight-list-create'),
    path('weights/<int:pk>/', WeightEntryDetailView.as_view(), name='weight-delete'),

    path('restaurants/', RestaurantSearchView.as_view(), name='restaurant-search'),

    path('analytics/events/', AnalyticsEventView.as_view(), name='analytics-events'),

    path('admin/dashboard/', AdminDashboardStatsView.as_view(), name='admin-dashboard-stats'),
]