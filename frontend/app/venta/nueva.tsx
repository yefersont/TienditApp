
import {
    FlatList,
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';

import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCallback, useMemo, useState, useEffect } from 'react';

import {
    ArrowLeft,
    Search,
    X,
    Plus,
    Minus,
    ShoppingCart,
    Trash2,
    Check,
    PackageSearch,
} from 'lucide-react-native';

import Loader from '../../components/loader';
import API_URL from '../../services/apis';
import { useAuth } from '../../context/AuthContext';

// =========================
// TIPOS
// =========================

type Producto = {
    id: string;
    nombre: string;
    precioVenta: string;
    stock: number;
};

type ItemCarrito = {
    producto: Producto;
    cantidad: number;
};

// =========================
// FORMATO
// =========================

function formatoPesos(valor: number) {
    return `$${Math.round(valor).toLocaleString('es-CO')}`;
}

// =========================
// PANTALLA
// =========================

export default function NuevaVentaScreen() {
    const { sucursalId, sucursalNombre } = useLocalSearchParams<{
        sucursalId: string;
        sucursalNombre: string;
    }>();

    const { token } = useAuth();

    const [productos, setProductos] = useState<Producto[]>([]);
    const [cargando, setCargando] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [carrito, setCarrito] = useState<Record<string, ItemCarrito>>({});
    const [carritoVisible, setCarritoVisible] = useState(false);
    const [procesando, setProcesando] = useState(false);

    const ALTO_FILA = 62;

    // =========================
    // OBTENER PRODUCTOS
    // =========================

    const obtenerProductos = useCallback(async () => {
        if (!sucursalId) return;

        try {
            const response = await fetch(
                `${API_URL}/productos/sucursal/${sucursalId}`
            );

            if (!response.ok) {
                throw new Error('Error al obtener los productos');
            }

            const data: Producto[] = await response.json();
            setProductos(data);
        } catch (error) {
            console.error('Error cargando productos:', error);
        } finally {
            setCargando(false);
        }
    }, [sucursalId]);

    useFocusEffect(
        useCallback(() => {
            obtenerProductos();
        }, [obtenerProductos])
    );

    // =========================
    // FILTRAR PRODUCTOS
    // =========================

    const productosFiltrados = useMemo(() => {
        const termino = busqueda.trim().toLowerCase();

        if (!termino) return productos;

        return productos.filter((p) =>
            p.nombre.toLowerCase().includes(termino)
        );
    }, [productos, busqueda]);

    // =========================
    // CARRITO
    // =========================

    const itemsCarrito = Object.values(carrito);

    const totalUnidades = itemsCarrito.reduce(
        (acc, item) => acc + item.cantidad,
        0
    );

    const totalVenta = itemsCarrito.reduce(
        (acc, item) =>
            acc + Number(item.producto.precioVenta) * item.cantidad,
        0
    );

    const cantidadEnCarrito = (productoId: string) =>
        carrito[productoId]?.cantidad ?? 0;

    const agregarProducto = (producto: Producto) => {
        setCarrito((prev) => {
            const actual = prev[producto.id]?.cantidad ?? 0;

            if (actual >= producto.stock) return prev;

            return {
                ...prev,
                [producto.id]: {
                    producto,
                    cantidad: actual + 1,
                },
            };
        });
    };

    const quitarProducto = (producto: Producto) => {
        setCarrito((prev) => {
            const actual = prev[producto.id]?.cantidad ?? 0;

            if (actual <= 1) {
                const { [producto.id]: _omitido, ...resto } = prev;
                return resto;
            }

            return {
                ...prev,
                [producto.id]: {
                    producto,
                    cantidad: actual - 1,
                },
            };
        });
    };

    const eliminarDelCarrito = (productoId: string) => {
        setCarrito((prev) => {
            const { [productoId]: _omitido, ...resto } = prev;
            return resto;
        });
    };

    // =========================
    // CONFIRMAR VENTA
    // =========================

    const confirmarVenta = async () => {
        if (itemsCarrito.length === 0) return;

        try {
            setProcesando(true);

            if (!token) {
                throw new Error('No hay sesión activa');
            }

            const payload = {
                sucursalId,
                items: itemsCarrito.map((item) => ({
                    productoId: item.producto.id,
                    cantidad: item.cantidad,
                    precioUnitario: Number(item.producto.precioVenta),
                })),
            };

            const response = await fetch(`${API_URL}/ventas`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);

                throw new Error(
                    data?.message || 'Error al registrar la venta'
                );
            }

            setCarrito({});
            setCarritoVisible(false);
            router.back();

        } catch (error) {
            console.error('Error registrando venta:', error);
        } finally {
            setProcesando(false);
        }
    };

    // =========================
    // CERRAR CARRITO VACÍO
    // =========================

    useEffect(() => {
        if (carritoVisible && itemsCarrito.length === 0) {
            const timer = setTimeout(
                () => setCarritoVisible(false),
                400
            );

            return () => clearTimeout(timer);
        }
    }, [itemsCarrito, carritoVisible]);

    // =========================
    // ESTILOS
    // =========================

    const estiloTarjeta = {
        borderWidth: 1,
        borderColor: '#f3e8ea',
        shadowColor: '#e57d90',
        shadowOpacity: 0.045,
        shadowRadius: 7,
        shadowOffset: { width: 0, height: 2 },
        elevation: 1,
    };

    return (
        <>
            <Stack.Screen
                options={{
                    headerShown: false,
                    statusBarColor: '#ffffff',
                    statusBarStyle: 'dark',
                }}
            />

            <View className="flex-1 bg-[#fffafa]">

                {/* =========================
                    HEADER
                ========================= */}

                <View className="border-b border-[#f3e8ea] bg-white">
                    <SafeAreaView edges={['top']}>
                        <View className="relative h-[58px] flex-row items-center justify-center">

                            <Pressable
                                onPress={() => router.back()}
                                hitSlop={12}
                                className="absolute left-3 z-10 h-11 w-11 items-center justify-center"
                            >
                                <ArrowLeft
                                    color="#2D2D32"
                                    size={24}
                                    strokeWidth={2}
                                />
                            </Pressable>

                            <Text className="text-[20px] font-bold text-[#2D2D32]">
                                Nueva venta
                            </Text>

                        </View>
                    </SafeAreaView>
                </View>

                {/* =========================
                    PRODUCTOS
                ========================= */}

                <View className="flex-1 px-5 pt-5">

                    {/* BUSCADOR */}

                    <View
                        className="mb-5 flex-row items-center rounded-[16px] border border-[#f3e8ea] bg-white px-4"
                        style={estiloTarjeta}
                    >
                        <Search color="#e57d90" size={19} />

                        <TextInput
                            value={busqueda}
                            onChangeText={setBusqueda}
                            placeholder="Buscar producto..."
                            placeholderTextColor="#aaa0a2"
                            className="ml-3 flex-1 py-3.5 text-[14px] text-[#2D2D32]"
                        />

                        {busqueda.length > 0 && (
                            <Pressable
                                onPress={() => setBusqueda('')}
                                hitSlop={8}
                            >
                                <X color="#999999" size={18} />
                            </Pressable>
                        )}
                    </View>

                    {cargando ? (
                        <Loader />
                    ) : (

                        <FlatList
                            data={productosFiltrados}
                            keyExtractor={(item) => item.id}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={{
                                paddingBottom: totalUnidades > 0 ? 110 : 30,
                                flexGrow:
                                    productosFiltrados.length === 0 ? 1 : 0,
                            }}
                            ListEmptyComponent={
                                <View className="flex-1 items-center justify-center py-20">

                                    <Text className="text-[17px] font-bold text-[#2D2D32]">
                                        Sin resultados
                                    </Text>

                                    <Text className="mt-2 text-center text-[13px] text-[#999999]">
                                        No encontramos productos con ese nombre.
                                    </Text>

                                </View>
                            }
                            renderItem={({ item }) => {
                                const cantidad = cantidadEnCarrito(item.id);
                                const sinStock = item.stock <= 0;

                                return (
                                    <View
                                        className="mb-3 flex-row items-center rounded-[18px] bg-white px-4 py-3.5"
                                        style={estiloTarjeta}
                                    >

                                        <View className="flex-1 pr-3">

                                            <Text
                                                className="text-[14px] font-semibold text-[#2D2D32]"
                                                numberOfLines={1}
                                            >
                                                {item.nombre}
                                            </Text>

                                            <View className="mt-1.5 flex-row items-center">

                                                <Text className="text-[14px] font-bold text-[#e57d90]">
                                                    {formatoPesos(
                                                        Number(item.precioVenta)
                                                    )}
                                                </Text>

                                                <Text className="ml-2 text-[11px] text-[#999999]">
                                                    · {item.stock} disponibles
                                                </Text>

                                            </View>
                                        </View>

                                        {sinStock ? (

                                            <View className="rounded-lg bg-[#fff0f2] px-3 py-2">
                                                <Text className="text-[11px] font-semibold text-[#d16a7d]">
                                                    Agotado
                                                </Text>
                                            </View>

                                        ) : cantidad === 0 ? (

                                            // BOTÓN AGREGAR: SOLO EL +

                                            <Pressable
                                                onPress={() => agregarProducto(item)}
                                                hitSlop={10}
                                                className="h-10 w-10 items-center justify-center"
                                            >
                                                <Plus
                                                    color="#e57d90"
                                                    size={25}
                                                    strokeWidth={2.2}
                                                />
                                            </Pressable>

                                        ) : (

                                            // CONTROL DE CANTIDAD

                                            <View className="flex-row items-center">

                                                <Pressable
                                                    onPress={() => quitarProducto(item)}
                                                    hitSlop={8}
                                                    className="h-9 w-9 items-center justify-center"
                                                >
                                                    <Minus
                                                        color="#999999"
                                                        size={17}
                                                    />
                                                </Pressable>

                                                <Text className="min-w-[24px] text-center text-[14px] font-bold text-[#2D2D32]">
                                                    {cantidad}
                                                </Text>

                                                <Pressable
                                                    onPress={() => agregarProducto(item)}
                                                    hitSlop={8}
                                                    disabled={cantidad >= item.stock}
                                                    className="h-9 w-9 items-center justify-center"
                                                >
                                                    <Plus
                                                        color={
                                                            cantidad >= item.stock
                                                                ? '#e8c4ca'
                                                                : '#e57d90'
                                                        }
                                                        size={22}
                                                        strokeWidth={2.2}
                                                    />
                                                </Pressable>

                                            </View>
                                        )}

                                    </View>
                                );
                            }}
                        />
                    )}
                </View>

                {/* =========================
                    BARRA DEL CARRITO
                ========================= */}

                {totalUnidades > 0 && (
                    <SafeAreaView edges={['bottom']}>

                        <Pressable
                            onPress={() => setCarritoVisible(true)}
                            className="mx-5 mb-3 flex-row items-center justify-between rounded-[18px] bg-[#e57d90] px-5 py-4 active:bg-[#d16a7d]"
                            style={{
                                shadowColor: '#e57d90',
                                shadowOpacity: 0.22,
                                shadowRadius: 10,
                                shadowOffset: { width: 0, height: 4 },
                                elevation: 4,
                            }}
                        >

                            <View className="flex-row items-center">

                                <View className="h-9 w-9 items-center justify-center rounded-xl bg-white/20">
                                    <ShoppingCart
                                        color="#ffffff"
                                        size={18}
                                    />
                                </View>

                                <Text className="ml-3 text-[14px] font-bold text-white">
                                    {totalUnidades}{' '}
                                    {totalUnidades === 1
                                        ? 'producto'
                                        : 'productos'}
                                </Text>

                            </View>

                            <Text className="text-[16px] font-bold text-white">
                                {formatoPesos(totalVenta)}
                            </Text>

                        </Pressable>

                    </SafeAreaView>
                )}
            </View>

            {/* =========================
                MODAL CARRITO
            ========================= */}

            <Modal
                visible={carritoVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setCarritoVisible(false)}
            >
                <View className="flex-1 justify-end">

                    {/* FONDO */}

                    <Pressable
                        className="absolute inset-0 bg-black/40"
                        onPress={() => setCarritoVisible(false)}
                    />

                    {/* PANEL */}

                    <View className="max-h-[80%] rounded-t-[28px] bg-white px-5 pb-8 pt-5">

                        <View className="mb-5 items-center">
                            <View className="h-1.5 w-10 rounded-full bg-[#f3e8ea]" />
                        </View>

                        {/* TÍTULO */}

                        <View className="mb-5 flex-row items-center justify-between">

                            <Text className="text-[20px] font-bold text-[#2D2D32]">
                                Resumen de venta
                            </Text>

                            <Pressable
                                onPress={() => setCarritoVisible(false)}
                                hitSlop={10}
                                className="h-9 w-9 items-center justify-center rounded-full bg-[#fff0f2]"
                            >
                                <X color="#777777" size={18} />
                            </Pressable>

                        </View>

                        {/* PRODUCTOS DEL CARRITO */}

                        <FlatList
                            data={itemsCarrito}
                            keyExtractor={(item) => item.producto.id}
                            showsVerticalScrollIndicator={true}
                            style={{ maxHeight: ALTO_FILA * 8 }}
                            contentContainerStyle={{ paddingBottom: 4 }}
                            getItemLayout={(_, index) => ({
                                length: ALTO_FILA,
                                offset: ALTO_FILA * index,
                                index,
                            })}
                            initialNumToRender={10}
                            removeClippedSubviews={true}
                            decelerationRate="normal"
                            scrollEventThrottle={16}
                            bounces={true}
                            nestedScrollEnabled={true}
                            keyboardShouldPersistTaps="handled"
                            ItemSeparatorComponent={() => (
                                <View className="h-[1px] bg-[#f3e8ea]" />
                            )}
                            renderItem={({ item }) => (
                                <View
                                    style={{ height: ALTO_FILA }}
                                    className="flex-row items-center py-3"
                                >

                                    <View className="flex-1 pr-2">

                                        <Text
                                            className="text-[13px] font-semibold text-[#2D2D32]"
                                            numberOfLines={1}
                                        >
                                            {item.producto.nombre}
                                        </Text>

                                        <Text className="mt-0.5 text-[11px] text-[#999999]">
                                            {formatoPesos(
                                                Number(item.producto.precioVenta)
                                            )}{' '}
                                            c/u
                                        </Text>

                                    </View>

                                    {/* CANTIDAD */}

                                    <View className="mr-2 flex-row items-center">

                                        <Pressable
                                            onPress={() => quitarProducto(item.producto)}
                                            hitSlop={8}
                                            className="h-8 w-8 items-center justify-center"
                                        >
                                            <Minus color="#999999" size={15} />
                                        </Pressable>

                                        <Text className="min-w-[20px] text-center text-[13px] font-bold text-[#2D2D32]">
                                            {item.cantidad}
                                        </Text>

                                        <Pressable
                                            onPress={() => agregarProducto(item.producto)}
                                            hitSlop={8}
                                            disabled={
                                                item.cantidad >= item.producto.stock
                                            }
                                            className="h-8 w-8 items-center justify-center"
                                        >
                                            <Plus
                                                color={
                                                    item.cantidad >= item.producto.stock
                                                        ? '#e8c4ca'
                                                        : '#e57d90'
                                                }
                                                size={19}
                                                strokeWidth={2.2}
                                            />
                                        </Pressable>

                                    </View>

                                    {/* SUBTOTAL */}

                                    <Text className="w-[76px] text-right text-[13px] font-bold text-[#2D2D32]">
                                        {formatoPesos(
                                            Number(item.producto.precioVenta) *
                                            item.cantidad
                                        )}
                                    </Text>

                                    {/* ELIMINAR */}

                                    <Pressable
                                        onPress={() =>
                                            eliminarDelCarrito(item.producto.id)
                                        }
                                        hitSlop={8}
                                        className="ml-2 h-8 w-7 items-center justify-center"
                                    >
                                        <Trash2 color="#d16a7d" size={16} />
                                    </Pressable>

                                </View>
                            )}
                        />

                        {/* TOTAL */}

                        <View className="mt-4 flex-row items-center justify-between border-t border-[#f3e8ea] pt-4">

                            <Text className="text-[15px] font-semibold text-[#2D2D32]">
                                Total
                            </Text>

                            <Text className="text-[22px] font-bold text-[#e57d90]">
                                {formatoPesos(totalVenta)}
                            </Text>

                        </View>

                        {/* CONFIRMAR */}

                        <Pressable
                            onPress={confirmarVenta}
                            disabled={
                                procesando || itemsCarrito.length === 0
                            }
                            className="mt-5 flex-row items-center justify-center rounded-[16px] py-4"
                            style={{
                                backgroundColor:
                                    procesando || itemsCarrito.length === 0
                                        ? '#f3c5cd'
                                        : '#e57d90',
                                ...(!procesando && itemsCarrito.length > 0
                                    ? {
                                        shadowColor: '#e57d90',
                                        shadowOpacity: 0.2,
                                        shadowRadius: 8,
                                        shadowOffset: {
                                            width: 0,
                                            height: 3,
                                        },
                                        elevation: 3,
                                    }
                                    : {}),
                            }}
                        >

                            {!procesando && (
                                <Check
                                    color="#ffffff"
                                    size={18}
                                    style={{ marginRight: 8 }}
                                />
                            )}

                            <Text className="text-[14px] font-bold uppercase tracking-wide text-white">
                                {procesando
                                    ? 'Procesando...'
                                    : 'Confirmar venta'}
                            </Text>

                        </Pressable>

                    </View>
                </View>
            </Modal>
        </>
    );
}
