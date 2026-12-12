import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

export default function SalinityGraph({ history = [] }) {
  const labels = history.map((_, i) => i)

  const data = {
    labels,
    datasets: [
      {
        label: 'Well Water',
        data: history.map(h => h.well),
        borderColor: 'rgb(42, 120, 214)',
        backgroundColor: 'rgba(42, 120, 214, 0.1)',
        tension: 0,
        fill: false,
        borderWidth: 2,
        pointRadius: 2
      },
      {
        label: 'Palm Runoff',
        data: history.map(h => h.palms),
        borderColor: 'rgb(76, 175, 80)',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0,
        fill: false,
        borderWidth: 2,
        borderDash: [6, 4],
        pointRadius: 2
      },
      {
        label: 'Salicornia Brine',
        data: history.map(h => h.salicornia),
        borderColor: 'rgb(255, 152, 0)',
        backgroundColor: 'rgba(255, 152, 0, 0.1)',
        tension: 0,
        fill: false,
        borderWidth: 2,
        pointRadius: 2
      },
      {
        label: 'Shrimp Brine',
        data: history.map(h => h.shrimp),
        borderColor: 'rgb(233, 30, 99)',
        backgroundColor: 'rgba(233, 30, 99, 0.1)',
        tension: 0,
        fill: false,
        borderWidth: 2,
        pointRadius: 2
      }
    ]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 15,
          font: { size: 12, weight: '500' }
        }
      },
      title: {
        display: false
      }
    },
    scales: {
      y: {
        type: 'logarithmic',
        min: 1000,
        ticks: {
          callback: function(value) {
            const n = Number(value)
            const exp = Math.log10(n)
            if (Math.abs(exp - Math.round(exp)) > 0.01) return ''
            return n >= 1000 ? `${Math.round(n / 1000)}k ppm` : `${n} ppm`
          }
        },
        title: {
          display: true,
          text: 'Salinity (ppm)'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Time (steps)'
        }
      }
    }
  }

  return (
    <div className="salinity-graph card">
      <h3>Salinity Levels Over Time</h3>
      <Line data={data} options={options} />
    </div>
  )
}
