import { Box, Card, CardContent, Chip, Link, Stack, Typography } from '@mui/material';

function ExperienceSection({ experiences }) {
  return (
    <Box component="section">
      <Typography variant="overline" color="primary.light">
        Experience
      </Typography>
      <Typography variant="h5" component="h2" gutterBottom>
        Work history
      </Typography>
      <Stack spacing={2.5}>
        {experiences.map((item) => (
          <Card
            key={item.id}
            variant="outlined"
            sx={{
              backgroundColor: 'rgba(15,18,35,0.7)',
              borderColor: 'primary.dark',
            }}
          >
            <CardContent>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={1}
              >
                <Box>
                  <Typography variant="subtitle1" component="h3" color="primary.light">
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    {item.company}{item.location && ' - ' + item.location}
                    {item.remote ? ' - Remote' : ''}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                  {item.dateRangeText}
                </Typography>
              </Stack>
              {item.summary ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {item.summary}
                </Typography>
              ) : null}
              <Stack component="ul" spacing={0.75} sx={{ pl: 2, mt: 1.5, mb: 0 }}>
                {item.description?.map((line, idx) => (
                  <Typography key={idx} component="li" variant="body2" color="text.primary">
                    {line}
                  </Typography>
                ))}
              </Stack>
              {item.independent && (
                <Stack direction="row" flexWrap="wrap" useFlexGap spacing={2} sx={{ my: 1.5 }}>
                  <Link href="https://github.com/zekenaulty/Agentica/blob/a86a96d59407dbbad7001d2ddc2afb3c9b21487f/Agentica.Clients.Tests/ProviderAttemptRetentionTests.cs#L73">
                    Agentica failure tests
                  </Link>
                  <Link href="https://github.com/zekenaulty/cognition/blob/86aa29453f879a529a8bb9dada43559f6c09ace2/src/Cognition.Jobs/ToolExecutionHandler.cs#L68">
                    Cognition job handler
                  </Link>
                </Stack>
              )}
              {item.skillsUsed?.length ? (
                <Stack
                  direction="row"
                  spacing={0.75}
                  flexWrap="wrap"
                  useFlexGap
                  sx={{ mt: 1.5 }}
                >
                  {item.skillsUsed.map((skill) => (
                    <Chip
                      key={skill}
                      label={skill}
                      size="small"
                      color="default"
                      variant="outlined"
                      sx={{ opacity: 0.9 }}
                    />
                  ))}
                </Stack>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}

export default ExperienceSection;
