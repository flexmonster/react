"use client";

import React, { useContext, useEffect, useId, useRef, forwardRef, useImperativeHandle } from 'react';
import { FlatFieldList, type IFMFlatFieldList, type IFMFlatFieldListOptionsInputParams, type IFMStateInputParams } from '@flexmonster/js';
import { FMStateContext } from './FMStateContext';

export interface FMFlatFieldListRef extends IFMFlatFieldList {
}

export interface FMFlatFieldListProps {
  state?: IFMStateInputParams;
  options?: IFMFlatFieldListOptionsInputParams;
}

const FMFlatFieldList = forwardRef<FMFlatFieldListRef, FMFlatFieldListProps>(({ state: ownState, options }, ref) => {
    const groupState = useContext(FMStateContext);
    const state = ownState ?? groupState;

    const containerId = `fm-flat-field-list-${useId()}`;
    const flatFieldListRef = useRef<IFMFlatFieldList | null>(null);

    useImperativeHandle(ref, () => {
        const methodCache = new Map<string | symbol, (...args: any[]) => any>();

        const handler: ProxyHandler<IFMFlatFieldList> = {
            get(_, prop) {
                const instance = flatFieldListRef.current;
                if (!instance || !(prop in instance)) return undefined;

                const value = (instance as any)[prop];
                if (typeof value !== 'function') return value;

                if (!methodCache.has(prop)) {
                    methodCache.set(prop, (...args: any[]) =>
                        flatFieldListRef.current
                            ? (flatFieldListRef.current as any)[prop]?.apply(flatFieldListRef.current, args)
                            : undefined
                    );
                }
                return methodCache.get(prop);
            },
        };

        return new Proxy({} as IFMFlatFieldList, handler) as FMFlatFieldListRef;
    }, []);

    useEffect(() => {
        const flatFieldList = FlatFieldList(containerId, { state, options });
        flatFieldListRef.current = flatFieldList;
        return () => {
            flatFieldListRef.current?.dispose();
            flatFieldListRef.current = null;
        };
    }, [containerId]);

    useEffect(() => {
        if (flatFieldListRef.current && state) {
            // flatFieldListRef.current.setReport({ state });
        }
    }, [state]);

    return <div style={{ width: '100%', height: '100%' }} id={containerId} />;
});

FMFlatFieldList.displayName = 'FMFlatFieldList';

export default FMFlatFieldList;
