-- Enable TimescaleDB extension
CREATE EXTENSION IF NOT EXISTS timescaledb;

-- Create databases if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'trading_platform') THEN
        CREATE DATABASE trading_platform;
    END IF;

    IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'market_data') THEN
        CREATE DATABASE market_data;
    END IF;
END $$;

-- Connect to market_data database to create hypertable
\c market_data;

-- Create market_data table (hypertable) for OHLCV data
CREATE TABLE IF NOT EXISTS market_data (
    pair TEXT NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL,
    open DECIMAL,
    high DECIMAL,
    low DECIMAL,
    close DECIMAL,
    volume DECIMAL
);

-- Create hypertable on timestamp column, partitioned by pair
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM timescaledb_information.hypertables
        WHERE hypertable_name = 'market_data'
    ) THEN
        SELECT create_hypertable('market_data', 'timestamp', partitioning_column => 'pair', number_partitions => 4);
    END IF;
END $$;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_market_data_pair_timestamp ON market_data (pair, timestamp DESC);