using Arena.AI.Core.Models;

namespace Arena.AI.Core.Logic;

public static class MapGenerator
{
    private static Random rnd = new();

   
    public static int[,] GenerateRandomTopology(int width, int height, int mountainsCount, int swampsCount, int riversCount, IEnumerable<Unit> allUnits)
    {
        int[,] grid = new int[width, height];

        // спочатку карта це повністю трава
        for (int x = 0; x < width; x++)
        {
            for (int y = 0; y < height; y++)
            {
                grid[x, y] = 1;
            }
        }

        // 2. вільні координати без чудіків
        List<Coordinate> freeCells = new List<Coordinate>();
        for (int x = 0; x < width; x++)
        {
            for (int y = 0; y < height; y++)
            {
                int currentX = x;
                int currentY = y;

                //чи є чудік на цих координатах?
                bool hasUnit = allUnits.Any(u => u.XPosition == currentX && u.YPosition == currentY);

                if (!hasUnit)
                {
                    freeCells.Add(new Coordinate(currentX, currentY));
                }
            }
        }

        // перешкоди
        void PlaceObstacles(int count, int penalty)
        {
            for (int i = 0; i < count && freeCells.Count > 0; i++)
            {
                int index = rnd.Next(freeCells.Count);
                var cell = freeCells[index];

                grid[cell.X, cell.Y] = penalty;

                
                freeCells.RemoveAt(index);
            }
        }

        // 3. Розставляєм перешкоди
        PlaceObstacles(mountainsCount, 1);    // Гори (штраф 1)
        PlaceObstacles(swampsCount, 3);       // Болото (штраф 3)
        PlaceObstacles(riversCount, 1000);    // Річка (штраф 1000/заблоковано)

        return grid;
    }

    public static int[,] LoadTopologyFromFile(string filePath)
{
    if (!File.Exists(filePath))
    {
        throw new FileNotFoundException($"Файл карти не знайдено: {filePath}");
    }

    string[] lines = File.ReadAllLines(filePath);
    int height = lines.Length;
    int width = lines[0].Length;

    int[,] grid = new int[width, height];

    for (int y = 0; y < height; y++)
    {
        string line = lines[y];
        for (int x = 0; x < width; x++)
        {
            char symbol = x < line.Length ? line[x] : '.';
            
            // Мапінг символів на штрафи
            grid[x, y] = symbol switch
            {
                'M' or '1' => 1,    // Гора
                'S' or '3' => 3,    // Болото
                'R' or 'X' or '#' => 1000, // річка
                _ => 1              // Звичайна земля
            };
        }
    }

    return grid;
}


public record ShortestPathResult(
    bool IsReachable,
    int TotalCost,
    List<Coordinate> Path
);

public static ShortestPathResult FindShortestPath(int[,] grid, Coordinate start, Coordinate end)
{
    int width = grid.GetLength(0);
    int height = grid.GetLength(1);

    if (start.X < 0 || start.X >= width || start.Y < 0 || start.Y >= height ||
        end.X < 0 || end.X >= width || end.Y < 0 || end.Y >= height)
    {
        return new ShortestPathResult(false, int.MaxValue, []);
    }

    if (grid[start.X, start.Y] >= 1000 || grid[end.X, end.Y] >= 1000)
    {
        return new ShortestPathResult(false, int.MaxValue, []);
    }

    int[,] dist = new int[width, height];
    Coordinate?[,] prev = new Coordinate?[width, height];

    for (int x = 0; x < width; x++)
    {
        for (int y = 0; y < height; y++)
        {
            dist[x, y] = int.MaxValue;
        }
    }

    dist[start.X, start.Y] = 0;

    var pq = new PriorityQueue<Coordinate, int>();
    pq.Enqueue(start, 0);

    int[] dx = { 0, 0, -1, 1 };
    int[] dy = { -1, 1, 0, 0 };

    while (pq.Count > 0)
    {
        var current = pq.Dequeue();

        if (current.X == end.X && current.Y == end.Y)
            break;

        for (int i = 0; i < 4; i++)
        {
            int nx = current.X + dx[i];
            int ny = current.Y + dy[i];

            if (nx < 0 || nx >= width || ny < 0 || ny >= height)
                continue;

            int stepCost = grid[nx, ny];
            if (stepCost >= 1000) // непрохідна перешкода / річка
                continue;

            int newCost = dist[current.X, current.Y] + stepCost;
            if (newCost < dist[nx, ny])
            {
                dist[nx, ny] = newCost;
                prev[nx, ny] = current;
                pq.Enqueue(new Coordinate(nx, ny), newCost);
            }
        }
    }

    if (dist[end.X, end.Y] == int.MaxValue)
    {
        return new ShortestPathResult(false, int.MaxValue, []);
    }

    var path = new List<Coordinate>();
    Coordinate? step = end;
    while (step is not null)
    {
        path.Add(step.Value);
        if (step.Value.X == start.X && step.Value.Y == start.Y)
            break;
        step = prev[step.Value.X, step.Value.Y];
    }

    path.Reverse();
    return new ShortestPathResult(true, dist[end.X, end.Y], path);
}

public static bool IsMapConnected(int[,] grid, Coordinate start, Coordinate end)
{
    int width = grid.GetLength(0);
    int height = grid.GetLength(1);

    if (grid[start.X, start.Y] >= 1000 || grid[end.X, end.Y] >= 1000)
        return false;

    bool[,] visited = new bool[width, height];
    Queue<Coordinate> queue = new Queue<Coordinate>();

    queue.Enqueue(start);
    visited[start.X, start.Y] = true;

    int[] dx = { 0, 0, -1, 1 };
    int[] dy = { -1, 1, 0, 0 };

    while (queue.Count > 0)
    {
        var current = queue.Dequeue();

        if (current.X == end.X && current.Y == end.Y)
            return true;

        for (int i = 0; i < 4; i++)
        {
            int nx = current.X + dx[i];
            int ny = current.Y + dy[i];

            if (nx >= 0 && nx < width && ny >= 0 && ny < height)
            {
                if (!visited[nx, ny] && grid[nx, ny] < 1000)
                {
                    visited[nx, ny] = true;
                    queue.Enqueue(new Coordinate(nx, ny));
                }
            }
        }
    }

    return false;
}


public static bool IsMapValid(
    int[,] grid,
    Coordinate start,
    Coordinate end,
    double minWalkableRatio = 0.65,
    int? maxPathCost = null)
{
    var pathResult = FindShortestPath(grid, start, end);
    if (!pathResult.IsReachable)
        return false;

    if (maxPathCost.HasValue && pathResult.TotalCost > maxPathCost.Value)
        return false;

    int width = grid.GetLength(0);
    int height = grid.GetLength(1);
    int totalCells = width * height;
    int walkableCells = 0;

    for (int x = 0; x < width; x++)
    {
        for (int y = 0; y < height; y++)
        {
            if (grid[x, y] < 1000)
                walkableCells++;
        }
    }

    double walkableRatio = (double)walkableCells / totalCells;
    return walkableRatio >= minWalkableRatio;
}

}

