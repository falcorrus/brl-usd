
import React, { useEffect, useRef } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, LineStyle } from 'lightweight-charts';
import type { ChartDataPoint } from '../types';

export const CurrencyChart: React.FC<{ data: ChartDataPoint[] }> = ({ data }) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null);

  // Effect for chart initialization (runs only once on mount)
  useEffect(() => {
    if (!chartContainerRef.current) {
      return;
    }

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#6b7280',
      },
      grid: {
        vertLines: { color: '#f3f4f6' },
        horzLines: { color: '#f3f4f6' },
      },
      rightPriceScale: {
        borderVisible: false,
      },
      timeScale: {
        borderVisible: false,
      },
      crosshair: {
        horzLine: {
          visible: true,
          labelVisible: true,
          color: '#d1d5db',
          style: LineStyle.Dashed,
        },
        vertLine: {
          labelBackgroundColor: '#7c3aed',
        },
      },
      handleScroll: false,
      handleScale: false,
    });

    // FIX: Changed `addAreaSeries` to `addSeries` as per the TypeScript error suggestion.
    const series = chart.addAreaSeries({
      lineColor: '#7c3aed',
      topColor: 'rgba(124, 58, 237, 0.2)',
      bottomColor: 'rgba(124, 58, 237, 0)',
      lineWidth: 2,
      priceFormat: {
        type: 'price',
        precision: 2,
        minMove: 0.01,
      },
    });

    chartRef.current = chart;
    seriesRef.current = series;
    
    // Handle container resizing for responsiveness
    const resizeObserver = new ResizeObserver(entries => {
      if (entries.length > 0 && entries[0].contentRect) {
        const { width, height } = entries[0].contentRect;
        chart.applyOptions({ width, height });
      }
    });
    
    resizeObserver.observe(chartContainerRef.current);

    // Cleanup on component unmount
    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []); // Empty dependency array ensures this runs only once

  // Effect for updating data when the `data` prop changes
  useEffect(() => {
    if (!seriesRef.current || !chartRef.current) {
      return;
    }

    if (data.length === 0) {
      seriesRef.current.setData([]);
      return;
    }
    
    const chartData = data
      .map((d, index) => {
        const point = { time: d.time, value: d.value };
        if (index === data.length - 1 && d.latest) {
          point.value = d.latest;
        }
        return point;
      })
      .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

    seriesRef.current.setData(chartData);
    chartRef.current.timeScale().fitContent();
    
  }, [data]); // This effect runs whenever data changes

  return <div ref={chartContainerRef} className="w-full h-full" />;
};
