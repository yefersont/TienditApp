
import {
  ScrollView,
  Pressable,
  Text,
  View,
  RefreshControl,
} from 'react-native';

import { Stack, useLocalSearchParams, router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';

import Loader from '@/components/loader';
import AppHeader from '@/components/AppHeader';
import AsideMenu from '../../components/aside';

import {
  ShoppingCart,
  Boxes,
  History,
  ChevronRight,
  Wallet,
  TrendingUp,
  ArrowLeftRight,
  AlertCircle,
  RefreshCw,
} from 'lucide-react-native';

import API_URL from '../../services/apis';
import { useAuth } from '../../context/AuthContext';

// =========================
// TIPOS
// =========================

type TipoMovimiento = 'ENTRADA' | 'SALIDA' | 'AJUSTE';

type DashboardData = {
  resumen: {
    ventas: number;
    utilidad: number;
    movimientos: number;
  };

  stockBajo: {
    id: string;
    productoId: string;
    nombre: string;
    cantidad: number;
    stockMinimo: number;
  }[];

  movimientosRecientes: {
    id: string;
    productoId: string;
    producto: string;
    tipo: TipoMovimiento;
    cantidad: number;
    usuario: string;
    createdAt: string;
    totalVenta: number;
    utilidad: number;
  }[];
};

// =========================
// OPCIONES
// =========================

const accesosSecundarios = [
  {
    id: '3',
    titulo: 'Ver inventario',
    ruta: '/inventario',
    icono: Boxes,
  },
  {
    id: '4',
    titulo: 'Historial',
    ruta: '/historial/historial',
    icono: History,
  },
];

const tipoConfig = {
  ENTRADA: {
    color: '#4CAF7D',
    signo: '+',
    etiqueta: 'Entrada',
  },
  SALIDA: {
    color: '#e57d90',
    signo: '-',
    etiqueta: 'Salida',
  },
  AJUSTE: {
    color: '#d99a42',
    signo: '',
    etiqueta: 'Ajuste',
  },
};

// =========================
// FORMATO
// =========================

function formatoPesos(valor: number) {
  return `$${valor.toLocaleString('es-CO')}`;
}

function formatoHora(fecha: string) {
  const date = new Date(fecha);

  return date.toLocaleTimeString('es-CO', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

// =========================
// SALIR DE SUCURSAL
// =========================

const salirDeSucursal = () => {
  router.replace('/');
};

// =========================
// HOME
// =========================

export default function HomeScreen() {
  const { sucursalId, sucursalNombre } = useLocalSearchParams<{
    sucursalId: string;
    sucursalNombre: string;
  }>();

  const { logout } = useAuth();

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  // =========================
  // CARGAR DASHBOARD
  // =========================

  const cargarDashboard = async (refrescar = false) => {
    try {
      if (refrescar) {
        setRefrescando(true);
      } else {
        setCargando(true);
      }

      setError(false);

      const response = await fetch(
        `${API_URL}/dashboard/${sucursalId}`,
      );

      if (!response.ok) {
        setError(true);
        return;
      }

      const data: DashboardData = await response.json();

      setDashboard(data);
    } catch (error) {
      console.log('Error conectando con el dashboard:', error);
      setError(true);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!sucursalId) {
        return;
      }

      cargarDashboard();
    }, [sucursalId]),
  );

  // =========================
  // ESTILOS DE TARJETAS
  // =========================

  const estiloTarjeta = {
    borderWidth: 1,
    borderColor: '#f3e8ea',
    shadowColor: '#e57d90',
    shadowOpacity: 0.045,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: false,
          statusBarColor: '#e57d90',
          statusBarStyle: 'light',
        }}
      />

      <View className="flex-1 bg-[#fffafa]">

        <AppHeader
          titulo={sucursalNombre ?? 'Mi tienda'}
          onBack={salirDeSucursal}
          onMenu={() => setMenuAbierto(true)}
        />

        <AsideMenu
          visible={menuAbierto}
          onClose={() => setMenuAbierto(false)}
          onSalir={() => logout()}
        />

        {cargando ? (
          <Loader />
        ) : error || !dashboard ? (

          // =========================
          // ERROR
          // =========================

          <View className="flex-1 items-center justify-center px-8">

            <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-[#fff0f2]">
              <AlertCircle color="#e57d90" size={29} />
            </View>

            <Text className="text-center text-[17px] font-bold text-[#2D2D32]">
              No pudimos cargar tu información
            </Text>

            <Text className="mt-2 text-center text-[13px] leading-5 text-[#888888]">
              Verifica tu conexión e inténtalo nuevamente.
            </Text>

            <Pressable
              onPress={() => cargarDashboard()}
              className="mt-5 flex-row items-center rounded-xl border border-[#fdb4bf] bg-white px-5 py-3 active:border-[#e57d90]"
            >
              <RefreshCw color="#e57d90" size={17} />

              <Text className="ml-2 text-[14px] font-semibold text-[#2D2D32]">
                Intentar nuevamente
              </Text>
            </Pressable>

          </View>

        ) : (

          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 18,
              paddingTop: 18,
              paddingBottom: 40,
            }}
            refreshControl={
              <RefreshControl
                refreshing={refrescando}
                onRefresh={() => cargarDashboard(true)}
                tintColor="#e57d90"
                colors={['#e57d90']}
              />
            }
          >

            {/* =========================
                RESUMEN
            ========================= */}

            <View className="mb-7 flex-row gap-2.5">

              {/* Ventas */}

              <View
                className="flex-1 rounded-[18px] bg-white px-3 py-3.5"
                style={estiloTarjeta}
              >
                <View className="mb-3 h-8 w-8 items-center justify-center rounded-xl bg-[#fff0f2]">
                  <Wallet color="#e57d90" size={17} />
                </View>

                <Text className="text-[10px] font-medium text-[#888888]">
                  Ventas del mes
                </Text>

                <Text
                  className="mt-1 text-[16px] font-bold text-[#2D2D32]"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatoPesos(dashboard.resumen.ventas)}
                </Text>
              </View>

              {/* Utilidad */}

              <View
                className="flex-1 rounded-[18px] bg-white px-3 py-3.5"
                style={estiloTarjeta}
              >
                <View className="mb-3 h-8 w-8 items-center justify-center rounded-xl bg-[#eef8f1]">
                  <TrendingUp color="#4CAF7D" size={17} />
                </View>

                <Text className="text-[10px] font-medium text-[#888888]">
                  Utilidad
                </Text>

                <Text
                  className="mt-1 text-[16px] font-bold text-[#4CAF7D]"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatoPesos(dashboard.resumen.utilidad)}
                </Text>
              </View>

              {/* Movimientos */}

              <View
                className="flex-1 rounded-[18px] bg-white px-3 py-3.5"
                style={estiloTarjeta}
              >
                <View className="mb-3 h-8 w-8 items-center justify-center rounded-xl bg-[#f5f1eb]">
                  <ArrowLeftRight color="#b58b55" size={17} />
                </View>

                <Text className="text-[10px] font-medium text-[#888888]">
                  Movimientos
                </Text>

                <Text className="mt-1 text-[16px] font-bold text-[#2D2D32]">
                  {dashboard.resumen.movimientos}
                </Text>
              </View>

            </View>

            {/* =========================
                ACCESOS DIRECTOS
            ========================= */}

            <View className="mb-7">

              <Text className="mb-3 text-[16px] font-bold text-[#2D2D32]">
                Accesos directos
              </Text>

              {/* Nueva venta */}

              <Pressable
                onPress={() => {
                  router.push({
                    pathname: '/venta/nueva',
                    params: {
                      sucursalId,
                      sucursalNombre,
                    },
                  });
                }}
                className="mb-3 flex-row items-center rounded-[18px] border border-[#f3e8ea] bg-white px-4 py-3.5 active:border-[#e57d90]"
                style={estiloTarjeta}
              >
                <View className="mr-4 h-10 w-10 items-center justify-center rounded-xl bg-[#fff0f2]">
                  <ShoppingCart color="#e57d90" size={19} />
                </View>

                <View className="flex-1">
                  <Text className="text-[14px] font-semibold text-[#2D2D32]">
                    Nueva venta
                  </Text>

                  <Text className="mt-0.5 text-[11px] text-[#999999]">
                    Registra una venta al instante
                  </Text>
                </View>

                <ChevronRight color="#b7a2a6" size={19} />
              </Pressable>

              {/* Accesos secundarios */}

              <View className="gap-3">

                {accesosSecundarios.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      if (item.titulo === 'Ver inventario') {
                        router.push({
                          pathname: '/(tabs)/inventario',
                          params: {
                            sucursalId,
                            sucursalNombre,
                          },
                        });
                      } else if (item.titulo === 'Historial') {
                        router.push({
                          pathname: '/historial/historial',
                          params: {
                            sucursalId,
                            sucursalNombre,
                          },
                        });
                      }
                    }}
                    className="flex-row items-center rounded-[18px] border border-[#f3e8ea] bg-white px-4 py-3.5 active:border-[#e57d90]"
                    style={estiloTarjeta}
                  >
                    <View className="mr-4 h-10 w-10 items-center justify-center rounded-xl bg-[#fff0f2]">
                      <item.icono color="#e57d90" size={19} />
                    </View>

                    <Text className="flex-1 text-[14px] font-semibold text-[#2D2D32]">
                      {item.titulo}
                    </Text>

                    <ChevronRight color="#b7a2a6" size={19} />
                  </Pressable>
                ))}

              </View>
            </View>

            {/* =========================
                STOCK BAJO
            ========================= */}

            <View className="mb-7">

              <Text className="mb-3 text-[16px] font-bold text-[#2D2D32]">
                Stock bajo
              </Text>

              <View
                className="rounded-[18px] bg-white px-4 py-1"
                style={estiloTarjeta}
              >

                {dashboard.stockBajo.length === 0 ? (

                  <View className="items-center py-6">
                    <View className="mb-2 h-10 w-10 items-center justify-center rounded-full bg-[#fff0f2]">
                      <Boxes color="#e57d90" size={19} />
                    </View>

                    <Text className="text-[13px] font-medium text-[#777777]">
                      Todo está en orden
                    </Text>

                    <Text className="mt-1 text-[11px] text-[#aaaaaa]">
                      No tienes productos con stock bajo
                    </Text>
                  </View>

                ) : (

                  dashboard.stockBajo.map((producto, index) => (
                    <View
                      key={producto.id}
                      className={`flex-row items-center justify-between py-3 ${index !== dashboard.stockBajo.length - 1
                          ? 'border-b border-[#f3e8ea]'
                          : ''
                        }`}
                    >
                      <View className="flex-1 pr-3">
                        <Text className="text-[13px] font-semibold text-[#2D2D32]">
                          {producto.nombre}
                        </Text>

                        <Text className="mt-1 text-[11px] text-[#999999]">
                          Mínimo: {producto.stockMinimo} unidades
                        </Text>
                      </View>

                      <View className="rounded-lg bg-[#fff0f2] px-2.5 py-1.5">
                        <Text className="text-[12px] font-bold text-[#e57d90]">
                          {producto.cantidad} und
                        </Text>
                      </View>
                    </View>
                  ))

                )}

              </View>
            </View>

            {/* =========================
                ACTIVIDAD RECIENTE
            ========================= */}

            <View>

              <View className="mb-3 flex-row items-center justify-between">

                <Text className="text-[16px] font-bold text-[#2D2D32]">
                  Actividad reciente
                </Text>

                {dashboard.movimientosRecientes.length > 2 && (
                  <Pressable
                    onPress={() => setMostrarTodos(!mostrarTodos)}
                    className="py-1"
                  >
                    <Text className="text-[12px] font-semibold text-[#e57d90]">
                      {mostrarTodos ? 'Mostrar menos' : 'Mostrar todo'}
                    </Text>
                  </Pressable>
                )}

              </View>

              <View
                className="rounded-[18px] bg-white px-4 py-1"
                style={estiloTarjeta}
              >

                {dashboard.movimientosRecientes.length === 0 ? (

                  <View className="items-center py-6">
                    <View className="mb-2 h-10 w-10 items-center justify-center rounded-full bg-[#fff0f2]">
                      <History color="#e57d90" size={19} />
                    </View>

                    <Text className="text-[13px] font-medium text-[#777777]">
                      Sin actividad reciente
                    </Text>

                    <Text className="mt-1 text-[11px] text-[#aaaaaa]">
                      Aquí aparecerán tus movimientos
                    </Text>
                  </View>

                ) : (

                  (mostrarTodos
                    ? dashboard.movimientosRecientes
                    : dashboard.movimientosRecientes.slice(0, 2)
                  ).map((mov, index) => {

                    const config = tipoConfig[mov.tipo];

                    const movimientosMostrados = mostrarTodos
                      ? dashboard.movimientosRecientes
                      : dashboard.movimientosRecientes.slice(0, 2);

                    return (
                      <View
                        key={mov.id}
                        className={`flex-row items-center py-3 ${index !== movimientosMostrados.length - 1
                            ? 'border-b border-[#f3e8ea]'
                            : ''
                          }`}
                      >

                        <View
                          className="mr-3 h-2 w-2 rounded-full"
                          style={{
                            backgroundColor: config.color,
                          }}
                        />

                        <View className="flex-1 pr-2">
                          <Text
                            className="text-[13px] font-semibold text-[#2D2D32]"
                            numberOfLines={1}
                          >
                            {mov.producto}
                          </Text>

                          <Text className="mt-1 text-[11px] text-[#999999]">
                            {config.etiqueta} · {formatoHora(mov.createdAt)}
                          </Text>

                          <Text className="mt-0.5 text-[10px] text-[#aaaaaa]">
                            {mov.usuario}
                          </Text>
                        </View>

                        <Text
                          className="text-[13px] font-bold"
                          style={{
                            color: config.color,
                          }}
                        >
                          {config.signo}
                          {Math.abs(mov.cantidad)}
                        </Text>

                      </View>
                    );
                  })

                )}

              </View>
            </View>

          </ScrollView>
        )}

      </View>
    </>
  );
}
