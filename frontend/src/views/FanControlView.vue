<template>
  <div class="fan-view">
    <h2 class="page-title">Fan Control</h2>

    <ErrorAlert
      :message="store.error"
      :retry="true"
      @retry="store.fetchShadow()"
      @dismiss="store.error = null"
      class="fan-view__error"
    />

    <el-row :gutter="16">
      <!-- Temperature card -->
      <el-col :xs="12" :md="8">
        <SensorCard
          title="Temperature"
          icon="Thermometer"
          :value="formatTemp(store.fan.temperature)"
          unit="BME280"
          :loading="store.loading && !store.lastSeen"
        />
      </el-col>

      <!-- Humidity card -->
      <el-col :xs="12" :md="8">
        <SensorCard
          title="Humidity"
          icon="Opportunity"
          :value="formatHumidity(store.fan.humidity)"
          unit="BME280"
          :loading="store.loading && !store.lastSeen"
        />
      </el-col>

      <!-- Fan control card -->
      <el-col :xs="24" :md="8">
        <DeviceCard
          title="Fan Speed"
          icon="WindPower"
          :status-label="fanSpeedLabel(store.fan.speed)"
          :status-type="store.fan.speed > 0 ? 'warning' : 'info'"
          :loading="store.loading && !store.lastSeen"
        >
          <FanControl
            :fan="store.fan"
            :disabled="!store.isOnline"
          />
        </DeviceCard>
      </el-col>
    </el-row>

    <!-- Temperature trend chart -->
    <el-row :gutter="16" class="fan-view__chart-row">
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="fan-view__chart-header">
              <el-icon :size="18"><TrendCharts /></el-icon>
              <span>Temperature Trend</span>
            </div>
          </template>
          <v-chart
            v-if="hasData"
            :option="tempChartOption"
            autoresize
            class="fan-view__chart"
          />
          <EmptyState v-else message="Waiting for sensor data..." />
        </el-card>
      </el-col>

      <!-- Humidity trend chart -->
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="fan-view__chart-header">
              <el-icon :size="18"><TrendCharts /></el-icon>
              <span>Humidity Trend</span>
            </div>
          </template>
          <v-chart
            v-if="hasData"
            :option="humChartOption"
            autoresize
            class="fan-view__chart"
          />
          <EmptyState v-else message="Waiting for sensor data..." />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { useDeviceStore } from '@/stores/deviceStore';
import { useSensorStore } from '@/stores/sensorStore';
import SensorCard from '@/components/common/SensorCard.vue';
import DeviceCard from '@/components/common/DeviceCard.vue';
import ErrorAlert from '@/components/common/ErrorAlert.vue';
import EmptyState from '@/components/common/EmptyState.vue';
import FanControl from '@/components/devices/FanControl.vue';
import { usePolling } from '@/composables/usePolling';
import { formatTemp, formatHumidity, fanSpeedLabel } from '@/utils/format';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

use([LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

const store = useDeviceStore();
const sensorStore = useSensorStore();

const hasData = computed(() => sensorStore.temperatureHistory.length > 0);

function makeChartOption(
  name: string,
  data: number[],
  color: string,
  valueFormatter: (v: number) => string,
) {
  return {
    tooltip: { trigger: 'axis' as const, valueFormatter },
    grid: { left: 50, right: 20, top: 20, bottom: 30 },
    xAxis: {
      type: 'category' as const,
      data: sensorStore.timestamps,
      axisLabel: { fontSize: 11, rotate: 45 },
      boundaryGap: false,
    },
    yAxis: {
      type: 'value' as const,
      axisLabel: { fontSize: 11 },
    },
    series: [
      {
        name,
        type: 'line',
        data,
        smooth: true,
        lineStyle: { color, width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: color.replace(')', ', 0.25)').replace('rgb', 'rgba') },
              { offset: 1, color: color.replace(')', ', 0.02)').replace('rgb', 'rgba') },
            ],
          },
        },
        symbol: 'none',
      },
    ],
  };
}

const tempChartOption = computed(() =>
  makeChartOption('Temperature', sensorStore.temperatureHistory, '#f56c6c', (v) => formatTemp(v)),
);

const humChartOption = computed(() =>
  makeChartOption('Humidity', sensorStore.humidityHistory, '#409eff', (v) => formatHumidity(v)),
);

const { start, stop } = usePolling(async () => {
  await store.fetchShadow();
  if (store.lastSeen) {
    sensorStore.appendPoint(
      store.fan.temperature,
      store.fan.humidity,
      store.light.lux,
    );
  }
}, 3000);

onMounted(start);
onUnmounted(stop);
</script>

<style scoped>
.fan-view {
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.fan-view__error {
  margin-bottom: 16px;
}

.fan-view__chart-row {
  margin-top: 16px;
}

.fan-view__chart-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.fan-view__chart {
  width: 100%;
  height: 260px;
}

@media (max-width: 767px) {
  .fan-view__chart {
    height: 200px;
  }
}
</style>
