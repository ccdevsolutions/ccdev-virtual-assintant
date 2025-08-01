import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { format, subDays, startOfDay } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const SatisfactionTrendsChart = ({ timeRange = '7d' }) => {
  // Generate sample satisfaction data
  const generateSatisfactionData = () => {
    const days = timeRange === '30d' ? 30 : timeRange === '7d' ? 7 : 1;
    const labels = [];
    const avgSatisfaction = [];
    const responseCount = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = startOfDay(subDays(new Date(), i));
      labels.push(format(date, days > 7 ? 'MMM dd' : 'EEE'));
      
      // Generate realistic satisfaction patterns (4.0-5.0 range)
      const baseSatisfaction = 4.0 + Math.random() * 1.0;
      avgSatisfaction.push(Number(baseSatisfaction.toFixed(1)));
      
      // Response count (number of ratings received)
      responseCount.push(Math.floor(Math.random() * 30) + 10);
    }

    return { labels, avgSatisfaction, responseCount };
  };

  const { labels, avgSatisfaction, responseCount } = generateSatisfactionData();

  const data = {
    labels,
    datasets: [
      {
        label: 'Average Satisfaction',
        data: avgSatisfaction,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
        pointBackgroundColor: '#f59e0b',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        yAxisID: 'y'
      },
      {
        label: 'Number of Ratings',
        data: responseCount,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: false,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#8b5cf6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        yAxisID: 'y1'
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#f59e0b',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          title: (context) => {
            return context[0].label;
          },
          label: (context) => {
            if (context.dataset.label === 'Average Satisfaction') {
              return `${context.dataset.label}: ${context.parsed.y}/5.0 ⭐`;
            }
            return `${context.dataset.label}: ${context.parsed.y}`;
          }
        }
      }
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        border: {
          display: false
        },
        ticks: {
          font: {
            size: 11
          },
          color: '#6b7280'
        }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        min: 3.0,
        max: 5.0,
        grid: {
          color: 'rgba(107, 114, 128, 0.1)',
          drawBorder: false
        },
        border: {
          display: false
        },
        ticks: {
          font: {
            size: 11
          },
          color: '#6b7280',
          stepSize: 0.2,
          callback: (value) => {
            return value.toFixed(1) + ' ⭐';
          }
        },
        title: {
          display: true,
          text: 'Satisfaction Rating',
          color: '#f59e0b',
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        grid: {
          drawOnChartArea: false
        },
        border: {
          display: false
        },
        ticks: {
          font: {
            size: 11
          },
          color: '#6b7280',
          callback: (value) => {
            return Math.floor(value);
          }
        },
        title: {
          display: true,
          text: 'Number of Ratings',
          color: '#8b5cf6',
          font: {
            size: 12,
            weight: '500'
          }
        }
      }
    },
    elements: {
      line: {
        borderWidth: 2
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart'
    }
  };

  return <Line data={data} options={options} />;
};

export default SatisfactionTrendsChart; 