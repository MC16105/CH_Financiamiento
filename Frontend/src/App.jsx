import { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Chip,
  Stack,
  CircularProgress,
  Alert,
  CssBaseline
} from '@mui/material';

import api from './api/axios';

function App() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get('/health')
        .then(response => setHealth(response.data))
        .catch(() => setError(true))
        .finally(() => setLoading(false));
  }, []);

  return (
      <>
        <CssBaseline />

        <Container maxWidth="sm" sx={{ mt: 8 }}>
          <Typography variant="h4" gutterBottom>
            CH Financiamiento
          </Typography>

          <Typography color="text.secondary" gutterBottom>
            Sistema de Gestión de Créditos
          </Typography>

          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Estado del sistema
              </Typography>

              <Stack spacing={2}>
                <Chip
                    label="React: Online"
                    color="success"
                />

                {loading && <CircularProgress />}

                {error && (
                    <Alert severity="error">
                      Error de comunicación con la API
                    </Alert>
                )}

                {health && (
                    <>
                      <Chip
                          label={`Laravel: ${health.backend}`}
                          color="success"
                      />

                      <Chip
                          label={`PostgreSQL: ${health.database}`}
                          color="success"
                      />
                    </>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Container>
      </>
  );
}

export default App;