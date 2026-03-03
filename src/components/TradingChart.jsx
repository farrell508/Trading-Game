'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createChart, CandlestickSeries } from 'lightweight-charts';
import { useStore } from '@/store/useStore';

export function TradingChart() {
    const chartContainerRef = useRef(null);
    const chartRef = useRef(null);
    const seriesRef = useRef(null);
    const entryLineRef = useRef(null);
    const liqLineRef = useRef(null);

    const setCurrentPrice = useStore((state) => state.setCurrentPrice);
    const currentInterval = useStore((state) => state.interval);
    const activePosition = useStore((state) => state.activePosition);

    const [loading, setLoading] = useState(true);

    // Interval mapping for Binance
    const intervalMap = {
        '1m': '1m',
        '3m': '3m',
        '5m': '5m',
        '10m': '15m' // Binance API has 1m, 3m, 5m, 15m. No 10m. We map 10m request to 15m or 5m. Let's use 15m.
    };

    useEffect(() => {
        if (!chartContainerRef.current) return;

        // Date formatter: YYYY-MM-DD HH:mm
        const formatDate = (ts) => {
            const d = new Date(ts * 1000);
            const Y = d.getFullYear();
            const M = String(d.getMonth() + 1).padStart(2, '0');
            const D = String(d.getDate()).padStart(2, '0');
            const h = String(d.getHours()).padStart(2, '0');
            const m = String(d.getMinutes()).padStart(2, '0');
            return `${Y}-${M}-${D} ${h}:${m}`;
        };

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: 'solid', color: '#111827' },
                textColor: '#D1D5DB',
            },
            grid: {
                vertLines: { color: '#374151' },
                horzLines: { color: '#374151' },
            },
            crosshair: {
                mode: 0,
            },
            rightPriceScale: {
                borderColor: '#374151',
            },
            localization: {
                timeFormatter: (ts) => formatDate(ts),
            },
            timeScale: {
                borderColor: '#374151',
                timeVisible: true,
                secondsVisible: false,
                tickMarkFormatter: (ts) => formatDate(ts),
            },
            width: chartContainerRef.current.clientWidth,
            height: 400,
        });

        const candlestickSeries = chart.addSeries(CandlestickSeries, {
            upColor: '#22c55e', // tailwind green-500
            downColor: '#ef4444', // tailwind red-500
            borderVisible: false,
            wickUpColor: '#22c55e',
            wickDownColor: '#ef4444',
        });

        chartRef.current = chart;
        seriesRef.current = candlestickSeries;

        const handleResize = () => {
            chart.applyOptions({ width: chartContainerRef.current.clientWidth });
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, []);

    // Manage entry price line and liquidation price line
    useEffect(() => {
        if (!seriesRef.current) return;

        // Remove old lines if they exist
        if (entryLineRef.current) {
            seriesRef.current.removePriceLine(entryLineRef.current);
            entryLineRef.current = null;
        }
        if (liqLineRef.current) {
            seriesRef.current.removePriceLine(liqLineRef.current);
            liqLineRef.current = null;
        }

        // Add new lines if there's an active position
        if (activePosition) {
            const { entryPrice, leverage, direction } = activePosition;

            // Entry price line (solid cyan)
            entryLineRef.current = seriesRef.current.createPriceLine({
                price: entryPrice,
                color: '#06b6d4', // cyan-500
                lineWidth: 2,
                lineStyle: 0, // Solid
                axisLabelVisible: true,
                title: `진입가 $${entryPrice.toFixed(2)}`,
            });

            // Liquidation price calculation
            // LONG: liqPrice = entryPrice * (1 - 1/leverage)
            // SHORT: liqPrice = entryPrice * (1 + 1/leverage)
            const isLong = direction === 'LONG';
            const liqPrice = isLong
                ? entryPrice * (1 - 1 / leverage)
                : entryPrice * (1 + 1 / leverage);

            // Liquidation price line (dashed orange-red)
            liqLineRef.current = seriesRef.current.createPriceLine({
                price: liqPrice,
                color: '#f97316', // orange-500
                lineWidth: 2,
                lineStyle: 2, // Dashed
                axisLabelVisible: true,
                title: `청산가 $${liqPrice.toFixed(2)}`,
            });
        }
    }, [activePosition]);

    // Fetch initial data and setup WebSocket
    useEffect(() => {
        if (!seriesRef.current) return;

        let ws = null;
        const binanceInterval = intervalMap[currentInterval] || '1m';

        // Calculate how many candles we need for ~1 week
        const intervalMinutes = { '1m': 1, '3m': 3, '5m': 5, '15m': 15 };
        const minutes = intervalMinutes[binanceInterval] || 1;
        const totalCandlesNeeded = Math.ceil((7 * 24 * 60) / minutes); // 1 week
        const BINANCE_LIMIT = 1000; // max per request

        const fetchHistory = async () => {
            setLoading(true);
            try {
                let allCandles = [];
                let endTime = Date.now();
                let remaining = totalCandlesNeeded;

                while (remaining > 0) {
                    const limit = Math.min(remaining, BINANCE_LIMIT);
                    const res = await fetch(
                        `https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=${binanceInterval}&limit=${limit}&endTime=${endTime}`
                    );
                    const data = await res.json();
                    if (!Array.isArray(data) || data.length === 0) break;

                    const candles = data.map(d => ({
                        time: d[0] / 1000,
                        open: parseFloat(d[1]),
                        high: parseFloat(d[2]),
                        low: parseFloat(d[3]),
                        close: parseFloat(d[4]),
                    }));

                    allCandles = [...candles, ...allCandles];
                    remaining -= data.length;

                    // Move endTime to just before the earliest candle we got
                    endTime = data[0][0] - 1;

                    if (data.length < limit) break; // no more data available
                }

                // Remove duplicates (by time) and sort
                const uniqueMap = new Map();
                allCandles.forEach(c => uniqueMap.set(c.time, c));
                const cdata = Array.from(uniqueMap.values()).sort((a, b) => a.time - b.time);

                seriesRef.current.setData(cdata);
                if (cdata.length > 0) {
                    setCurrentPrice(cdata[cdata.length - 1].close);
                }
            } catch (e) {
                console.error('Failed to fetch historical data', e);
            }
            setLoading(false);
        };

        const setupWS = () => {
            ws = new WebSocket(`wss://stream.binance.com:9443/ws/btcusdt@kline_${binanceInterval}`);
            ws.onmessage = (event) => {
                const message = JSON.parse(event.data);
                if (message.k) {
                    const kline = message.k;

                    if (kline.i !== binanceInterval) return; // Ignore messages from old socket if any

                    const candle = {
                        time: kline.t / 1000,
                        open: parseFloat(kline.o),
                        high: parseFloat(kline.h),
                        low: parseFloat(kline.l),
                        close: parseFloat(kline.c),
                    };

                    seriesRef.current.update(candle);
                    setCurrentPrice(candle.close);
                }
            };
        };

        fetchHistory().then(() => setupWS());

        return () => {
            if (ws) ws.close();
        };
    }, [currentInterval]);

    return (
        <div className="w-full h-full relative border border-gray-700 rounded-lg overflow-hidden bg-gray-900">
            {loading && (
                <div className="absolute inset-0 flex items-center justify-center z-10 bg-gray-900/50 backdrop-blur-sm">
                    <span className="text-white animate-pulse">Loading Chart...</span>
                </div>
            )}
            <div ref={chartContainerRef} className="w-full h-full min-h-[400px]" />
        </div>
    );
}

