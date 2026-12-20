import {
    Paper,
    Typography,
    Stack
} from '@mui/material';

import ConstructionIcon from '@mui/icons-material/Construction';

export default function ComingSoon({ title }) {
    return (
        <Paper sx={{ p: 5, textAlign: 'center' }}>
            <Stack spacing={2} alignItems="center">
                <ConstructionIcon
                    color="primary"
                    sx={{ fontSize: 65 }}
                />

                <Typography variant="h4">
                    {title}
                </Typography>

                <Typography color="text.secondary">
                    Módulo en desarrollo
                </Typography>
            </Stack>
        </Paper>
    );
}