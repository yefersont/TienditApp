
import {
    ScrollView,
    Pressable,
    Text,
    View,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
    UserRound,
    Store,
    Bell,
    ShieldCheck,
    Palette,
    Info,
    ChevronRight,
    LogOut,
    ArrowLeft,
} from 'lucide-react-native';

type Opcion = {
    titulo: string;
    descripcion: string;
    icono: React.ElementType;
};

type Seccion = {
    titulo: string;
    opciones: Opcion[];
};

const secciones: Seccion[] = [
    {
        titulo: 'CUENTA',
        opciones: [
            {
                titulo: 'Mi perfil',
                descripcion: 'Información personal y datos de acceso',
                icono: UserRound,
            },
            {
                titulo: 'Mi tienda',
                descripcion: 'Información de tu negocio y sucursal',
                icono: Store,
            },
        ],
    },
    {
        titulo: 'PREFERENCIAS',
        opciones: [
            {
                titulo: 'Notificaciones',
                descripcion: 'Alertas y avisos de tu tienda',
                icono: Bell,
            },
            {
                titulo: 'Apariencia',
                descripcion: 'Personaliza el aspecto de la aplicación',
                icono: Palette,
            },
        ],
    },
    {
        titulo: 'SEGURIDAD',
        opciones: [
            {
                titulo: 'Seguridad',
                descripcion: 'Contraseña y protección de tu cuenta',
                icono: ShieldCheck,
            },
        ],
    },
    {
        titulo: 'INFORMACIÓN',
        opciones: [
            {
                titulo: 'Acerca de TienditApp',
                descripcion: 'Información y versión de la aplicación',
                icono: Info,
            },
        ],
    },
];

export default function ConfiguracionScreen() {
    return (
        <>
            <Stack.Screen
                options={{
                    headerShown: false,
                    statusBarColor: '#e57d90',
                    statusBarStyle: 'light',
                }}
            />

            <View className="flex-1 bg-white">
                <SafeAreaView
                    className="flex-1"
                    edges={['left', 'right', 'bottom']}
                >
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{
                            paddingHorizontal: 20,
                            paddingTop: 80,
                            paddingBottom: 40,
                        }}
                    >
                        {/* Título */}
                        <Animated.View
                            entering={FadeInDown.duration(350)}
                            className="mb-7"
                        >
                            <View className="relative h-12 flex-row items-center justify-center">
                                <Pressable
                                    onPress={() => router.back()}
                                    className="absolute left-0 z-10 h-12 w-12 items-center justify-center"
                                >
                                    <ArrowLeft color="#000000" size={25} strokeWidth={2} />
                                </Pressable>

                                <Text className="text-[22px] font-bold text-[#2D2D32]">
                                    Configuración
                                </Text>
                            </View>
                        </Animated.View>



                        {/* Secciones */}
                        {secciones.map((seccion, index) => (
                            <Animated.View
                                key={seccion.titulo}
                                entering={FadeInDown
                                    .delay(180 + index * 100)
                                    .duration(350)}
                                className="mb-7"
                            >
                                <Text className="mb-3 ml-1 text-[12px] font-bold tracking-[1px] text-[#999999]">
                                    {seccion.titulo}
                                </Text>

                                <View
                                    className="rounded-[20px] border border-[#EEEEEE] bg-white px-4"
                                    style={{
                                        shadowColor: '#e57d90',
                                        shadowOpacity: 0.10,
                                        shadowRadius: 8,
                                        shadowOffset: {
                                            width: 0,
                                            height: 3,
                                        },
                                        elevation: 2,
                                    }}
                                >
                                    {seccion.opciones.map((opcion, i) => {
                                        const Icono = opcion.icono;

                                        return (
                                            <Pressable
                                                key={opcion.titulo}
                                                onPress={() => { }}
                                                className={`flex-row items-center py-4 ${i !== seccion.opciones.length - 1
                                                    ? 'border-b border-[#F3F3F3]'
                                                    : ''
                                                    }`}
                                            >
                                                <View className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-[#fff0f2]">
                                                    <Icono
                                                        color="#e57d90"
                                                        size={21}
                                                        strokeWidth={2}
                                                    />
                                                </View>

                                                <View className="flex-1">
                                                    <Text className="text-[15px] font-semibold text-[#2D2D32]">
                                                        {opcion.titulo}
                                                    </Text>

                                                    <Text className="mt-1 text-[12px] text-[#888888]">
                                                        {opcion.descripcion}
                                                    </Text>
                                                </View>

                                                <ChevronRight
                                                    color="#e57d90"
                                                    size={21}
                                                />
                                            </Pressable>
                                        );
                                    })}
                                </View>
                            </Animated.View>
                        ))}

                        {/* Versión */}
                        <Text className=" text-center text-[12px] text-[#AAAAAA]">
                            TienditApp · by TellZar
                        </Text>
                    </ScrollView>
                </SafeAreaView>
            </View>
        </>
    );
}
