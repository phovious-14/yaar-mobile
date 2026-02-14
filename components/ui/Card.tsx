import * as React from "react";
import { View, Text, ViewProps } from "react-native";
import { styled } from "nativewind";
import { BlurView } from 'expo-blur';
import { cn } from "../../lib/utils";

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledBlurView = styled(BlurView);

const Card = React.forwardRef<View, ViewProps>(
    ({ className, children, ...props }, ref) => (
        <StyledView
            ref={ref}
            className={cn(
                "rounded-[2rem] overflow-hidden border border-white/10 bg-black/20",
                className
            )}
            style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 20 },
                shadowOpacity: 0.5,
                shadowRadius: 40,
                elevation: 10,
            }}
            {...props}
        >
            <StyledBlurView intensity={20} tint="dark" className="flex-1 p-0">
                {children}
            </StyledBlurView>
        </StyledView>
    )
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<View, ViewProps>(
    ({ className, ...props }, ref) => (
        <StyledView
            ref={ref}
            className={cn("flex flex-col space-y-1.5 p-6", className)}
            {...props}
        />
    )
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<Text, React.ComponentProps<typeof Text>>(
    ({ className, ...props }, ref) => (
        <StyledText
            ref={ref}
            className={cn(
                "text-2xl font-semibold leading-none tracking-tight text-foreground",
                className
            )}
            {...props}
        />
    )
);
CardTitle.displayName = "CardTitle";

const CardContent = React.forwardRef<View, ViewProps>(
    ({ className, ...props }, ref) => (
        <StyledView ref={ref} className={cn("p-6 pt-0", className)} {...props} />
    )
);
CardContent.displayName = "CardContent";

export { Card, CardHeader, CardTitle, CardContent };
