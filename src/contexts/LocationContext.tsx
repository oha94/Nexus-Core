import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { Location } from '../types/models';

interface LocationContextType {
    locations: Location[];
    activeLocation: Location | null;
    setActiveLocation: (location: Location) => void;
    isLoading: boolean;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [locations, setLocations] = useState<Location[]>([]);
    const [activeLocation, setActiveLocation] = useState<Location | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchLocations() {
            try {
                const data = await invoke<Location[]>('get_locations');
                setLocations(data);

                // Persistence Logic
                const storedId = localStorage.getItem('activeLocationId');
                if (storedId) {
                    const found = data.find(l => l.id === storedId);
                    if (found) {
                        setActiveLocation(found);
                    } else if (data.length > 0) {
                        setActiveLocation(data[0]);
                    }
                } else if (data.length > 0) {
                    setActiveLocation(data[0]);
                }
            } catch (error) {
                console.error("Failed to fetch locations", error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchLocations();
    }, []);

    const handleSetActiveLocation = (location: Location) => {
        setActiveLocation(location);
        localStorage.setItem('activeLocationId', location.id);
    };

    return (
        <LocationContext.Provider value={{
            locations,
            activeLocation,
            setActiveLocation: handleSetActiveLocation,
            isLoading
        }}>
            {children}
        </LocationContext.Provider>
    );
};

export const useLocation = () => {
    const context = useContext(LocationContext);
    if (!context) throw new Error("useLocation must be used within LocationProvider");
    return context;
};
