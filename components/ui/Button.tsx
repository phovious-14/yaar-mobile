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
            primary: "bg-primary border-2 border-black", 
            secondary: "bg-black border-2 border-black",
            outline: "bg-white border-2 border-black",
            ghost: "",
        };

        // Variants for text
        const textStyles = {
            primary: 'text-black font-sans-bold uppercase tracking-wider text-sm',
            secondary: 'text-white font-sans-bold uppercase tracking-wider text-sm',
            outline: 'text-black font-sans-bold uppercase tracking-wider text-sm',
            ghost: 'text-black font-sans-medium text-sm opacity-60',
        };

        const sizeStyles = {
            sm: "h-10 px-4",
            md: "h-13 px-8",
            lg: "h-16 px-10",
        };

        const textSizeStyles = {
            sm: "text-xs font-bold",
            md: "text-sm font-black tracking-tight",
            lg: "text-lg font-black tracking-tighter",
        };

        return (
            <StyledTouchableOpacity
                ref={ref}
                activeOpacity={0.8}
                className={cn(
                    "items-center justify-center rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
                    variantStyles[variant],
                    sizeStyles[size],
                    className
                )}
                {...props}
            >
                <StyledText
                    className={cn(
                        "text-center uppercase",
                        textStyles[variant],
                        textSizeStyles[size],
                        textClassName
                    )}
                >
                    {children}
                </StyledText>
            </StyledTouchableOpacity>
        );
    }
);

Button.displayName = "Button";

export { Button };
