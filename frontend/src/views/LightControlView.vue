<template>
  <div class="light-view">
    <h2 class="page-title">Light Control</h2>

    <ErrorAlert
      :message="store.error"
      :retry="true"
      @retry="store.fetchShadow()"
      @dismiss="store.error = null"
      class="light-view__error"
    />

    <el-row :gutter="16">
      <!-- Lux sensor card -->
      <el-col :xs="24" :md="12">
        <SensorCard
          title="Ambient Light"
          icon="Sunny"
          :value="formatLux(store.light.lux)"
          unit="OPT3001"
          :loading="store.loading && !store.lastSeen"
        />
      </el-col>

      <!-- Light control card -->
      <el-col :xs="24" :md="12">
        <DeviceCard
          title="Light Control"
          icon="Sunny"
          :status-label="store.light.switch === 'on' ? `${store.light.mode.toUpperCase()}` : 'OFF'"
          :status-type="store.light.switch === 'on' ? 'success' : 'info'"
          :loading="store.loading && !store.lastSeen"
        >
          <LightControl
            :light="store.light"
            :disabled="!store.isOnline"
          />
        </DeviceCard>
      </el-col>
    </el-row>

    <!-- Lux trend chart -->
    <el-row :gutter="16" class="light-view__chart-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="light-view__chart-header">
              <el-icon :size="18"><TrendCharts /></el-icon>
              <span>Light Level Trend</span>
            </div>
          </template>
          <v-chart
            v-if="hasData"
            :option="chartOption"
            autoresize
            class="light-view__chart"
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
import LightControl from '@/components/devices/LightControl.vue';
import { usePolling } from '@/composables/usePolling';
import { formatLux } from '@/utils/format';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

use([LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

const store = useDeviceStore();
const sensorStore = useSensorStore();

const hasData = computed(() => sensorStore.luxHistory.length > 0);

const chartOption = computed(() => ({
  tooltip: {
    trigger: 'axis' as const,
    valueFormatter: (v: number) => formatLux(v),
  },
  grid: {
    left: 50,
    right: 20,
    top: 20,
    bottom: 30,
  },
  xAxis: {
    type: 'category' as const,
    data: sensorStore.timestamps,
    axisLabel: { fontSize: 11, rotate: 45 },
    boundaryGap: false,
  },
  yAxis: {
    type: 'value' as const,
    name: 'Lux',
    axisLabel: { fontSize: 11 },
    min: 0,
  },
  series: [
    {
      name: 'Light',
      type: 'line',
      data: sensorStore.luxHistory,
      smooth: true,
      lineStyle: { color: '#e6a23c', width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(230, 162, 60, 0.25)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.02)' },
          ],
        },
      },
      symbol: 'none',
    },
  ],
}));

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
.light-view {
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.light-view__error {
  margin-bottom: 16px;
}

.light-view__chart-row {
  margin-top: 16px;
}

.light-view__chart-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.light-view__chart {
  width: 100%;
  height: 280px;
}

@media (max-width: 767px) {
  .light-view__chart {
    height: 220px;
  }
}
</style>
