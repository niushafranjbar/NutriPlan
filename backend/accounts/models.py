from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    age = models.PositiveIntegerField(null=True, blank=True)
    height = models.DecimalField(max_digits=5, decimal_places=1, null=True, blank=True)
    weight = models.DecimalField(max_digits=5, decimal_places=1, null=True, blank=True)
    gender = models.CharField(max_length=20, blank=True)
    name = models.CharField(max_length=100, blank=True)
    activity = models.CharField(max_length=50, blank=True)
    goal = models.CharField(max_length=50, blank=True)

    def __str__(self):
        return self.user.username


class MealEntry(models.Model):
    MEAL_CHOICES = [
        ("Breakfast", "Breakfast"),
        ("Lunch", "Lunch"),
        ("Dinner", "Dinner"),
        ("Snacks", "Snacks"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="meal_entries"
    )
    food_name = models.CharField(max_length=150)
    meal_type = models.CharField(max_length=20, choices=MEAL_CHOICES)
    serving = models.CharField(max_length=100, blank=True)
    grams = models.DecimalField(max_digits=7, decimal_places=2, null=True, blank=True)
    calories = models.DecimalField(max_digits=8, decimal_places=2)
    protein = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    carbs = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    fat = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    fiber = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.food_name} - {self.user.username}"

class WeightEntry(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="weight_entries"
    )

    weight = models.DecimalField(
        max_digits=5,
        decimal_places=1
    )

    date = models.DateField()

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.weight} kg - {self.user.username}"

class AnalyticsEvent(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    visitor_id = models.CharField(max_length=100, blank=True)
    event_type = models.CharField(max_length=50)
    page = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.event_type} - {self.page}"