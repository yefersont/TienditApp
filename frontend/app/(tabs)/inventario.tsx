
import {
    FlatList,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';

import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import Animated, { FadeInDown } from 'react-native-reanimated';

import {
    ArrowLeft,
    Package,
    TriangleAlert,
    Plus,
    Search,
    X,
    PackageSearch,
    ChevronRight,
} from 'lucide-react-native';

import Loader from '../../components/loader';
import API_URL from '../../services/apis';

type Producto = {
    id: string;
    nombre: string;
    descripcion?: string;
    precioCompra: string;
    precioVenta: string;
    stock: number;
    stockMinimo: number;
};

export default function InventarioScreen() {
    const { sucursalId, sucursalNombre } = useLocalSearchParams<{
        sucursalId: string;
        sucursalNombre: string;
    }>();

    const [productos, setProductos] = useState<Producto[]>([]);
    const [cargando, setCargando] = useState(true);
    const [actualizando, setActualizando] = useState(false);
    const [busqueda, setBusqueda] = useState('');

    // =========================
    // OBTENER PRODUCTOS
    // =========================

    const obtenerProductos = useCallback(async (refresh = false) => {
        if (!sucursalId) return;

        if (refresh) {
            setActualizando(true);
        }

        try {
            const response = await fetch(
                `${API_URL}/productos/sucursal/${sucursalId}`
            );

            if (!response.ok) {
                throw new Error('Error al obtener el inventario');
            }

            const data: Producto[] = await response.json();
            setProductos(data);
        } catch (error) {
            console.error('Error cargando inventario:', error);
        } finally {
            setCargando(false);
            setActualizando(false);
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
    // FORMATO
    // =========================

    const formatoPrecio = (precio: string) => {
        return `$${Number(precio).toLocaleString('es-CO')}`;
    };

    // =========================
    // NAVEGACIÓN
    // =========================

    const irACrearProducto = () => {
        router.push({
            pathname: '/producto/NuevoProducto',
            params: {
                sucursalId,
                sucursalNombre,
            },
        });
    };

    const irADetalleProducto = (producto: Producto) => {
        router.push({
            pathname: '/producto/DetalleProducto',
            params: {
                productoId: producto.id,
                productoNombre: producto.nombre,
                sucursalId,
                sucursalNombre,
                stock: String(producto.stock),
                precioCompra: producto.precioCompra,
                precioVenta: producto.precioVenta,
                stockMinimo: String(producto.stockMinimo),
                descripcion: producto.descripcion ?? '',
            },
        });
    };

    // =========================
    // ESTILOS
    // =========================

    const estiloTarjeta = {
        borderWidth: 1,
        borderColor: '#f3e8ea',
        shadowColor: '#e57d90',
        shadowOpacity: 0.045,
        shadowRadius: 8,
        shadowOffset: {
            width: 0,
            height: 3,
        },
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
                                Inventario
                            </Text>

                        </View>
                    </SafeAreaView>
                </View>

                {/* =========================
                    CONTENIDO
                ========================= */}

                <SafeAreaView
                    className="flex-1"
                    edges={['left', 'right', 'bottom']}
                >
                    <View className="flex-1 px-5 pt-5">

                        {/* TÍTULO Y CANTIDAD */}

                        <View className="mb-4 flex-row items-center justify-between">

                            <View>
                                <Text className="text-[17px] font-bold text-[#2D2D32]">
                                    Productos
                                </Text>

                                <Text className="mt-0.5 text-[12px] text-[#999999]">
                                    Productos registrados en tu sucursal
                                </Text>
                            </View>

                            {!cargando && (
                                <View className="rounded-xl bg-[#fff0f2] px-3 py-1.5">
                                    <Text className="text-[12px] font-bold text-[#e57d90]">
                                        {productos.length}
                                    </Text>
                                </View>
                            )}

                        </View>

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

                        {/* LISTA */}

                        {cargando ? (
                            <Loader />
                        ) : (
                            <FlatList
                                data={productosFiltrados}
                                keyExtractor={(item) => item.id}
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"

                                refreshing={actualizando}
                                onRefresh={() => obtenerProductos(true)}

                                contentContainerStyle={{
                                    paddingBottom: 110,
                                    flexGrow:
                                        productosFiltrados.length === 0
                                            ? 1
                                            : 0,
                                }}

                                ListEmptyComponent={
                                    <View className="flex-1 items-center justify-center py-20">

                                        <View className="mb-4 h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0f2]">
                                            {busqueda ? (
                                                <PackageSearch
                                                    color="#e57d90"
                                                    size={26}
                                                />
                                            ) : (
                                                <Package
                                                    color="#e57d90"
                                                    size={26}
                                                />
                                            )}
                                        </View>

                                        <Text className="text-[17px] font-bold text-[#2D2D32]">
                                            {busqueda
                                                ? 'Sin resultados'
                                                : 'Sin productos'}
                                        </Text>

                                        <Text className="mt-2 px-5 text-center text-[13px] leading-5 text-[#999999]">
                                            {busqueda
                                                ? `No encontramos productos que coincidan con "${busqueda}".`
                                                : 'Esta sucursal todavía no tiene productos registrados.'}
                                        </Text>

                                    </View>
                                }

                                renderItem={({ item, index }) => {
                                    const stockBajo =
                                        item.stock <= item.stockMinimo;

                                    return (
                                        <Animated.View
                                            entering={FadeInDown
                                                .delay(index * 60)
                                                .duration(280)}
                                        >
                                            <Pressable
                                                onPress={() =>
                                                    irADetalleProducto(item)
                                                }
                                                className="mb-3.5 rounded-[18px] bg-white px-4 py-4 active:border-[#e57d90]"
                                                style={estiloTarjeta}
                                            >

                                                {/* NOMBRE Y STOCK */}

                                                <View className="flex-row items-center">

                                                    <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-[#fff0f2]">
                                                        <Package
                                                            color="#e57d90"
                                                            size={19}
                                                        />
                                                    </View>

                                                    <View className="flex-1 pr-2">

                                                        <Text
                                                            className="text-[14px] font-semibold text-[#2D2D32]"
                                                            numberOfLines={1}
                                                        >
                                                            {item.nombre}
                                                        </Text>

                                                        {item.descripcion ? (
                                                            <Text
                                                                className="mt-1 text-[11px] text-[#999999]"
                                                                numberOfLines={1}
                                                            >
                                                                {item.descripcion}
                                                            </Text>
                                                        ) : (
                                                            <Text className="mt-1 text-[11px] text-[#aaaaaa]">
                                                                Producto
                                                            </Text>
                                                        )}

                                                    </View>

                                                    <View className="items-end">

                                                        <Text className="text-[10px] font-medium text-[#999999]">
                                                            STOCK
                                                        </Text>

                                                        <Text
                                                            className={`mt-0.5 text-[18px] font-bold ${stockBajo
                                                                ? 'text-[#d16a7d]'
                                                                : 'text-[#2D2D32]'
                                                                }`}
                                                        >
                                                            {item.stock}
                                                        </Text>

                                                    </View>

                                                </View>

                                                {/* SEPARADOR */}

                                                <View className="my-3.5 h-[1px] bg-[#f3e8ea]" />

                                                {/* INFORMACIÓN */}

                                                <View className="flex-row items-center justify-between">

                                                    <View>
                                                        <Text className="text-[10px] text-[#999999]">
                                                            Compra
                                                        </Text>

                                                        <Text className="mt-1 text-[13px] font-semibold text-[#2D2D32]">
                                                            {formatoPrecio(item.precioCompra)}
                                                        </Text>
                                                    </View>

                                                    <View>
                                                        <Text className="text-[10px] text-[#999999]">
                                                            Venta
                                                        </Text>

                                                        <Text className="mt-1 text-[13px] font-semibold text-[#2D2D32]">
                                                            {formatoPrecio(item.precioVenta)}
                                                        </Text>
                                                    </View>

                                                    <View>
                                                        <Text className="text-[10px] text-[#999999]">
                                                            Mínimo
                                                        </Text>

                                                        <Text className="mt-1 text-[13px] font-semibold text-[#2D2D32]">
                                                            {item.stockMinimo}
                                                        </Text>
                                                    </View>

                                                    <ChevronRight
                                                        color="#c5aeb3"
                                                        size={18}
                                                    />

                                                </View>

                                                {/* STOCK BAJO */}

                                                {stockBajo && (
                                                    <View className="mt-3 flex-row items-center">

                                                        <TriangleAlert
                                                            color="#d16a7d"
                                                            size={14}
                                                        />

                                                        <Text className="ml-1.5 text-[11px] font-semibold text-[#d16a7d]">
                                                            Stock bajo
                                                        </Text>

                                                    </View>
                                                )}

                                            </Pressable>
                                        </Animated.View>
                                    );
                                }}
                            />
                        )}

                    </View>

                    {/* =========================
                        BOTÓN AGREGAR
                    ========================= */}

                    <Pressable
                        onPress={irACrearProducto}
                        hitSlop={8}
                        className="absolute bottom-6 right-6 h-14 w-14 items-center justify-center rounded-2xl bg-[#e57d90] active:bg-[#d16a7d]"
                        style={{
                            shadowColor: '#e57d90',
                            shadowOpacity: 0.24,
                            shadowRadius: 10,
                            shadowOffset: {
                                width: 0,
                                height: 4,
                            },
                            elevation: 4,
                        }}
                    >
                        <Plus
                            color="#ffffff"
                            size={25}
                            strokeWidth={2.2}
                        />
                    </Pressable>

                </SafeAreaView>
            </View>
        </>
    );
}
