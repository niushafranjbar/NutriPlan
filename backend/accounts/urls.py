from django.urls import path
from .views import (
    UserProfileView,
    UserRegistrationView,
    UserLoginView,
    MealEntryView,
    MealEntryDetailView
)

urlpatterns = [
    path('profile/', UserProfileView.as_view(), name='user-profile'),
    path('login/', UserLoginView.as_view(), name='api-login'),
    path('register/', UserRegistrationView.as_view(), name='api-register'),

    path('meals/', MealEntryView.as_view(), name='meal-list-create'),
    path('meals/<int:pk>/', MealEntryDetailView.as_view(), name='meal-delete'),
]