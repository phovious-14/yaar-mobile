import * as React from "react";
import { Text, TouchableOpacity, View, TouchableOpacityProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { styled } from "nativewind";
import { cn } from "../../lib/utils";

const StyledTouchableOpacity = styled(TouchableOpacity);
const StyledLinearGradient = styled(LinearGradient);
const StyledText = styled(Text);

interface ButtonProps extends TouchableOpacityProps {
    variant?: "primary" | "secondary" | "outline" | "ghost";
    size?: "sm" | "md" | "lg";
    className?: string;
    textClassName?: string;
    children: React.ReactNode;
}

const Button = React.forwardRef<React.ElementRef<typeof TouchableOpacity>, ButtonProps>(
    ({ className, textClassName, variant = "primary", size = "md", children, ...props }, ref) => {

        // Variants for container
        const variantStyles = {
            primary: "", // Handled by LinearGradient wrapper
            secondary: "bg-white/5 border border-white/10",
            outline: "border-2 border-primary",
            ghost: "",
        };

        // Variants for text
        const textStyles = {
            primary: 'text-white font-sans-bold uppercase tracking-wider text-sm',
            secondary: 'text-black font-sans-bold uppercase tracking-wider text-sm',
            outline: 'text-white font-sans-bold uppercase tracking-wider text-sm',
            ghost: 'text-gray-400 font-sans-medium text-sm',
        };

        const sizeStyles = {
            sm: "h-9 px-4",
            md: "h-12 px-7",
            lg: "h-15 px-9",
        };

        const textSizeStyles = {
            sm: "text-xs tracking-wide",
            md: "text-sm font-bold tracking-tight",
            lg: "text-base font-black tracking-tighter",
        };

        const Container = ({ children }: { children: React.ReactNode }) => {
            if (variant === "primary") {
                return (
                    <StyledLinearGradient
                        colors={['#FF5733', '#7B2CBF']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        className={cn(
                            "rounded-2xl items-center justify-center",
                            sizeStyles[size],
                            className
                        )}
                        style={{
                            shadowColor: '#FF5733',
                            shadowOffset: { width: 0, height: 10 },
                            shadowOpacity: 0.3,
                            shadowRadius: 20,
                            elevation: 10,
                        }}
                    >
                        {children}
                    </StyledLinearGradient>
                );
            }
            return (
                <View
                    className={cn(
                        "rounded-2xl items-center justify-center",
                        variantStyles[variant],
                        sizeStyles[size],
                        className
                    )}
                >
                    {children}
                </View>
            );
        };

        return (
            <StyledTouchableOpacity
                ref={ref}
                activeOpacity={0.7}
                {...props}
            >
                <Container>
                    <StyledText
                        className={cn(
                            "font-semibold text-center",
                            textStyles[variant],
                            textSizeStyles[size],
                            textClassName
                        )}
                    >
                        {children}
                    </StyledText>
                </Container>
            </StyledTouchableOpacity>
        );
    }
);

Button.displayName = "Button";

export { Button };
