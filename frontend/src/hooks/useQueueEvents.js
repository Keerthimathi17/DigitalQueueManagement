import { useEffect, useRef } from "react";
import { subscribeToQueueEvents } from "../services/socket";

const useQueueEvents = (onQueueUpdate) => {
  const updateRef = useRef(onQueueUpdate);

  useEffect(() => {
    updateRef.current = onQueueUpdate;
  }, [onQueueUpdate]);

  useEffect(() => {
    let timer;
    const handleQueueEvent = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => updateRef.current(), 100);
    };
    const unsubscribe = subscribeToQueueEvents(handleQueueEvent);

    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);
};

export default useQueueEvents;
