from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile, MealEntry, WeightEntry

class UserProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = UserProfile
        fields = ['age', 'height', 'weight', 'gender', 'name', 'activity', 'goal']


class UserRegistrationSerializer(serializers.ModelSerializer):

    password = serializers.CharField(write_only=True)
    name = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'name']

    def create(self, validated_data):
        name = validated_data.pop('name')

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=name
        )

        return user


class MealEntrySerializer(serializers.ModelSerializer):

    class Meta:
        model = MealEntry
        fields = [
            'id',
            'food_name',
            'meal_type',
            'serving',
            'grams',
            'calories',
            'protein',
            'carbs',
            'fat',
            'fiber',
            'date',
        ]

class WeightEntrySerializer(serializers.ModelSerializer):

    class Meta:
        model = WeightEntry
        fields = [
            'id',
            'weight',
            'date',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at'] 