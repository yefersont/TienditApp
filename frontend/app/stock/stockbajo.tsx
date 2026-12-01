
import { useCallback, useState } from 'react';
import {
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import {
    Stack,
    router,
    useFocusEffect,
    useLocalSearchParams,
} from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    ArrowLeft,
    Package,
    Search,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Loader from '@/components/loader';
import API_URL from '../../services/apis';

type ProductoStockBajo = {
    id: string;
    productoId: string;
    nombre: string;
    cantidad: number;
    stockMinimo: number;
};

export default function StockBajo() {

    const { sucursalId, sucursalNombre } = useLocalSearchParams<{
        sucursalId: string;
        sucursalNombre: string;
    }>();

    const [productos, setProductos] = useState<ProductoStockBajo[]>([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);

    const getStockBajo = async () => {
        try {
            setCargando(true);

            const token = await AsyncStorage.getItem('@tienditapp_token');

            if (!token) {
                router.replace('/login');
                return;
            }

            const response = await fetch(
                `${API_URL}/dashboard/${sucursalId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            if (!response.ok) {
                throw new Error('Error al consultar el stock bajo');
            }

            const resultado = await response.json();

            const lista: ProductoStockBajo[] = resultado.stockBajo ?? [];

            lista.sort((a, b) => a.cantidad - b.cantidad);

            setProductos(lista);

        } catch (error) {
            console.error('Error obteniendo stock bajo:', error);
        } finally {
            setCargando(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            if (sucursalId) {
                getStockBajo();
            }
        }, [sucursalId])
    );

    const productosFiltrados = productos.filter((producto) =>
        producto.nombre.toLowerCase().includes(busqueda.toLowerCase())
    );

    const abrirDetalle = (producto: ProductoStockBajo) => {
        router.push({
            pathname: '/inventario/DetalleProducto',
            params: {
                productoId: producto.productoId,
                productoNombre: producto.nombre,
                sucursalId,
                sucursalNombre,
                stock: String(producto.cantidad),
                stockMinimo: String(producto.stockMinimo),
            },
        });
    };

    return (
        <>
            <Stack.Screen
                options={{
                    headerShown: false,
                }}
            />

            <View className="flex-1 bg-[#fff7f8]">

                {/* HEADER */}
                <View className="rounded-b-[40px] bg-[#e57d90]">

                    <SafeAreaView edges={['top']}>

                        <View className="h-[80px] items-center justify-center">

                            <Pressable
                                onPress={() => router.back()}
                                hitSlop={12}
                                className="absolute left-4 top-1/2 -mt-4 h-8 w-8 items-center justify-center rounded-full active:bg-white/15"
                            >
                                <ArrowLeft color="#ffffff" size={22} />
                            </Pressable>

                            <Text className="mt-1 text-[24px] font-bold text-white">
                                Stock bajo
                            </Text>

                            <Text className="mt-0.5 text-[12px] text-white/80">
                                {sucursalNombre ?? 'Mi tienda'}
                            </Text>

                        </View>

                    </SafeAreaView>

                </View>

                {cargando ? (

                    <Loader />

                ) : (

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={{ paddingBottom: 35 }}
                    >

                        {/* LISTA DE PRODUCTOS */}
                        <View className="px-5 pt-6">

                            <Text className="mb-4 text-[16px] font-bold text-[#2D2D32]">
                                Productos con stock bajo
                            </Text>

                            {/* BUSCADOR */}
                            <View className="mb-4 flex-row items-center rounded-2xl bg-white px-4">

                                <Search
                                    color="#a15f6d"
                                    size={19}
                                />

                                <TextInput
                                    value={busqueda}
                                    onChangeText={setBusqueda}
                                    placeholder="Buscar producto..."
                                    placeholderTextColor="#b58b93"
                                    className="ml-3 h-[48px] flex-1 text-[13px] text-[#2D2D32]"
                                />

                            </View>

                            {/* CONTADOR */}
                            {productosFiltrados.length > 0 && (
                                <Text className="mb-3 text-[11px] text-[#a15f6d]">
                                    {productosFiltrados.length} productos
                                </Text>
                            )}

                            {/* PRODUCTOS */}
                            <View className="rounded-[20px] bg-white px-4">

                                {productosFiltrados.length === 0 ? (

                                    <View className="items-center py-10">

                                        <View className="mb-3 h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0f2]">

                                            <Package
                                                color="#e57d90"
                                                size={27}
                                            />

                                        </View>

                                        <Text className="text-[14px] font-bold text-[#2D2D32]">
                                            {busqueda
                                                ? 'No se encontraron productos'
                                                : '¡Todo está en orden!'}
                                        </Text>

                                        <Text className="mt-1 text-center text-[11px] text-[#a15f6d]">
                                            {busqueda
                                                ? 'Intenta buscar con otro nombre'
                                                : 'No tienes productos con stock bajo'}
                                        </Text>

                                    </View>

                                ) : (

                                    productosFiltrados.map((producto, index) => (

                                        <Pressable
                                            key={producto.productoId}
                                            onPress={() => abrirDetalle(producto)}
                                            className={`flex-row items-center py-4 active:opacity-70 ${index !== productosFiltrados.length - 1
                                                    ? 'border-b border-[#ffe3e8]'
                                                    : ''
                                                }`}
                                        >

                                            {/* ICONO */}
                                            <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#fff0f2]">

                                                <Package
                                                    color="#e57d90"
                                                    size={21}
                                                />

                                            </View>

                                            {/* INFORMACIÓN */}
                                            <View className="ml-3 flex-1">

                                                <Text
                                                    numberOfLines={1}
                                                    className="text-[13px] font-semibold text-[#2D2D32]"
                                                >
                                                    {producto.nombre}
                                                </Text>

                                                <Text className="mt-1 text-[11px] text-[#a15f6d]">
                                                    Stock mínimo: {producto.stockMinimo} unidades
                                                </Text>

                                            </View>

                                            {/* CANTIDAD */}
                                            <View className="ml-3 items-end">

                                                <Text className="text-[20px] font-bold text-[#d9536f]">
                                                    {producto.cantidad}
                                                </Text>

                                                <Text className="text-[10px] text-[#a15f6d]">
                                                    Unidades
                                                </Text>

                                            </View>

                                        </Pressable>

                                    ))

                                )}

                            </View>

                        </View>

                    </ScrollView>

                )}

            </View>
        </>
    );
}
