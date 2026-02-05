
from django.db import models
from django.contrib.auth.models import User

class EquipmentDataset(models.Model):
    EQUIPMENT_TYPES = [
        ('reactor', 'Reactor'),
        ('pump', 'Pump'),
        ('compressor', 'Compressor'),
        ('valve', 'Valve'),
        ('heat_exchanger', 'Heat Exchanger'),
        ('separator', 'Separator'),
        ('tank', 'Tank'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=255)
    file_path = models.FileField(upload_to='datasets/csv/', null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    total_equipment = models.IntegerField(default=0)
    avg_flowrate = models.FloatField(default=0.0)
    avg_pressure = models.FloatField(default=0.0)
    avg_temperature = models.FloatField(default=0.0)
    
    class Meta:
        ordering = ['-uploaded_at']
    
    def __str__(self):
        return f"{self.name} - {self.uploaded_at.strftime('%Y-%m-%d %H:%M')}"

class Equipment(models.Model):
    dataset = models.ForeignKey(EquipmentDataset, on_delete=models.CASCADE, related_name='equipment')
    equipment_name = models.CharField(max_length=255)
    equipment_type = models.CharField(max_length=50, choices=EquipmentDataset.EQUIPMENT_TYPES)
    flowrate = models.FloatField()
    pressure = models.FloatField()
    temperature = models.FloatField()
    
    
    def __str__(self):
        return self.equipment_name