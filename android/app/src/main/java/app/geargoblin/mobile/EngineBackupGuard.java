package app.geargoblin.mobile;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.lang.reflect.InvocationTargetException;

final class EngineBackupGuard {
    static final int LIMIT = 50 * 1024 * 1024;
    private EngineBackupGuard() {}

    static void validate(File file) throws IOException {
        if (!file.isFile() || file.length() <= 0 || file.length() > LIMIT)
            throw new IOException("Invalid backup size");
        // Browser-compatible builds may omit the private engine package.
        final Class<?> storage;
        try {
            storage = Class.forName("com.goblinengine.Storage");
        } catch (ClassNotFoundException absent) {
            return;
        }
        try (FileInputStream input = new FileInputStream(file)) {
            Object instance = storage.getField("INSTANCE").get(null);
            storage.getMethod("readBounded", java.io.InputStream.class, int.class)
                .invoke(instance, input, LIMIT);
        } catch (ReflectiveOperationException error) {
            throw new IOException("Engine backup validation failed", error);
        }
    }
}
