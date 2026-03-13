# 🌍 Green Ops – Carbon Aware Kubernetes Orchestrator

This project automatically moves workloads to the cleanest cloud region based on real-time carbon intensity.

## Features
- Carbon-aware scheduling
- Kubernetes CronJob automation
- ElectricityMap API integration
- Persistent storage using PVC
- Live dashboard

## Stack
- Kubernetes
- Node.js
- Docker
- ElectricityMap API
- Minikube

## Run

minikube start

kubectl apply -f k8s/

minikube service green-dashboard