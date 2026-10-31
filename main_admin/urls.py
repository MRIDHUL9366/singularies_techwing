from django.urls import path

from . import views

app_name = 'main_admin'

urlpatterns = [
    path('', views.home_landing, name='home_landing'),
]
