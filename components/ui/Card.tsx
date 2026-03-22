import * as React from "react";
import { View, Text, ViewProps } from "react-native";
import { styled } from "nativewind";
import { cn } from "../../lib/utils";

const StyledView = styled(View);
const StyledText = styled(Text);

const Card = React.forwardRef<View, ViewProps>(
    ({ className, children, ...props }, ref) => (
        <StyledView
            ref={ref}
            className={cn(
                "rounded-none overflow-hidden border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]",
                className
            )}
            {...props}
        >
            {children}
        </StyledView>
    )
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<View, ViewProps>(
    ({ className, ...props }, ref) => (
        <StyledView
            ref={ref}
            className={cn("flex flex-col space-y-1.5 p-6 border-b border-black/10", className)}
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
                "text-2xl font-black uppercase italic leading-none tracking-tighter text-black font-display",
                className
            )}
            {...props}
        />
    )
);
CardTitle.displayName = "CardTitle";

const CardContent = React.forwardRef<View, ViewProps>(
    ({ className, ...props }, ref) => (
        <StyledView ref={ref} className={cn("p-6", className)} {...props} />
    )
);
CardContent.displayName = "CardContent";

export { Card, CardHeader, CardTitle, CardContent };
