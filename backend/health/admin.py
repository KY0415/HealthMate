from django.contrib import admin
from .models import BMIRecord, MealLog, WorkoutLog, ProgressRecord

admin.site.register(BMIRecord)
admin.site.register(MealLog)
admin.site.register(WorkoutLog)
admin.site.register(ProgressRecord)