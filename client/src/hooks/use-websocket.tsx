import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from './use-auth';
import { apiRequest } from '@/lib/queryClient';

type MessageHandler = (data: any) => void;

interface UseWebSocketOptions {
  onNewMessage?: MessageHandler;
  onTyping?: MessageHandler;
  onStopTyping?: MessageHandler;
  onNewProposal?: MessageHandler;
  onProposalUpdate?: MessageHandler;
  onAuthSuccess?: MessageHandler;
  onSubscribed?: MessageHandler;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const connect = useCallback(async () => {
    if (!user) return;

    try {
      const tokenResponse = await apiRequest("GET", "/api/ws-token");
      const { token } = await tokenResponse.json();
      
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        ws.send(JSON.stringify({ type: 'auth', token }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case 'auth_success':
              setIsAuthenticated(true);
              optionsRef.current.onAuthSuccess?.(data);
              break;
            case 'new_message':
              optionsRef.current.onNewMessage?.(data.message);
              break;
            case 'typing':
              optionsRef.current.onTyping?.(data);
              break;
            case 'stop_typing':
              optionsRef.current.onStopTyping?.(data);
              break;
            case 'new_proposal':
              optionsRef.current.onNewProposal?.(data.proposal);
              break;
            case 'proposal_update':
              optionsRef.current.onProposalUpdate?.(data.proposal);
              break;
            case 'subscribed':
              optionsRef.current.onSubscribed?.(data);
              break;
            case 'error':
              console.error('WebSocket error:', data.message);
              break;
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsAuthenticated(false);
        wsRef.current = null;
        
        if (user) {
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, 3000);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    } catch (error) {
      console.error('Failed to get WebSocket token:', error);
      if (user) {
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 5000);
      }
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      connect();
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [user, connect]);

  const subscribeToProposal = useCallback((proposalId: number) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'subscribe_proposal',
        proposalId,
      }));
    }
  }, []);

  const unsubscribeFromProposal = useCallback((proposalId: number) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'unsubscribe_proposal',
        proposalId,
      }));
    }
  }, []);

  const sendTyping = useCallback((proposalId: number) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'typing',
        proposalId,
      }));
    }
  }, []);

  const sendStopTyping = useCallback((proposalId: number) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'stop_typing',
        proposalId,
      }));
    }
  }, []);

  return {
    isConnected,
    isAuthenticated,
    subscribeToProposal,
    unsubscribeFromProposal,
    sendTyping,
    sendStopTyping,
  };
}
