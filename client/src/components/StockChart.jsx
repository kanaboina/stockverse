import { useEffect, useMemo, useRef } from "react";
import { CandlestickSeries, HistogramSeries, createChart } from "lightweight-charts";

const StockChart = ({ data, label = "Price" }) => {
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const candleSeriesRef = useRef(null);
  const volumeSeriesRef = useRef(null);

  const candles = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data
      .filter((d) => d?.date && Number.isFinite(d.open) && Number.isFinite(d.high) && Number.isFinite(d.low) && Number.isFinite(d.close))
      .map((d) => ({
        time: d.date, // YYYY-MM-DD
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
        volume: Number.isFinite(d.volume) ? d.volume : 0,
      }));
  }, [data]);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: {
        background: { color: "transparent" },
        textColor: "#94a3b8",
        fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
      },
      grid: {
        vertLines: { color: "rgba(51, 65, 85, 0.25)" },
        horzLines: { color: "rgba(51, 65, 85, 0.25)" },
      },
      rightPriceScale: {
        borderColor: "rgba(51, 65, 85, 0.6)",
      },
      timeScale: {
        borderColor: "rgba(51, 65, 85, 0.6)",
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        vertLine: {
          color: "rgba(148, 163, 184, 0.3)",
          width: 1,
          style: 0,
        },
        horzLine: {
          color: "rgba(148, 163, 184, 0.3)",
          width: 1,
          style: 0,
        },
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#10b981",
      downColor: "#ef4444",
      borderUpColor: "#10b981",
      borderDownColor: "#ef4444",
      wickUpColor: "#10b981",
      wickDownColor: "#ef4444",
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "",
      color: "rgba(99, 102, 241, 0.6)",
    });

    candleSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.15, bottom: 0.25 },
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    volumeSeriesRef.current = volumeSeries;

    return () => {
      chartRef.current = null;
      candleSeriesRef.current = null;
      volumeSeriesRef.current = null;
      chart.remove();
    };
  }, []);

  useEffect(() => {
    const candleSeries = candleSeriesRef.current;
    const volumeSeries = volumeSeriesRef.current;
    const chart = chartRef.current;
    if (!candleSeries || !volumeSeries || !chart) return;

    if (!candles.length) {
      candleSeries.setData([]);
      volumeSeries.setData([]);
      return;
    }

    candleSeries.setData(candles.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));
    volumeSeries.setData(
      candles.map((c) => ({
        time: c.time,
        value: c.volume,
        color: c.close >= c.open ? "rgba(16, 185, 129, 0.45)" : "rgba(239, 68, 68, 0.45)",
      }))
    );

    chart.timeScale().fitContent();
  }, [candles]);

  if (!candles.length) {
    return (
      <div className="flex items-center justify-center h-64 text-dark-400">
        No chart data available
      </div>
    );
  }

  return (
    <div className="h-72 md:h-80">
      <div className="text-xs text-dark-400 mb-2">{label}</div>
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};

export default StockChart;