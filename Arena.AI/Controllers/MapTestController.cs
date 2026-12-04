using Arena.AI.Core.Logic;
using Arena.AI.Core.Models;
using Microsoft.AspNetCore.Mvc;

namespace Arena.AI.Api.Controllers; // заміни на свій namespace API-проєкту

[ApiController]
[Route("api/[controller]")]
public class MapTestController : ControllerBase
{
    /// <summary>
    /// Генерує випадкову карту з перевіркою зв'язності між двома точками
    /// </summary>
    [HttpPost("generate-random")]
    public IActionResult GenerateRandom(
        int width = 10,
        int height = 10,
        int mountains = 4,
        int swamps = 3,
        int rivers = 2)
    {
        var start = new Coordinate(0, 0);
        var end = new Coordinate(width - 1, height - 1);

        // Тимчасові "юніти" для прикладу, щоб не закинути перешкоди на старт/фініш
        var dummyUnits = new List<Unit>
        {
            new() { XPosition = start.X, YPosition = start.Y },
            new() { XPosition = end.X, YPosition = end.Y }
        };

        int[,] grid;
        bool isConnected;
        int attempts = 0;

        do
        {
            grid = MapGenerator.GenerateRandomTopology(width, height, mountains, swamps, rivers, dummyUnits);
            isConnected = MapGenerator.IsMapConnected(grid, start, end);
            attempts++;
        } while (!isConnected && attempts < 100);

        return Ok(new
        {
            Width = width,
            Height = height,
            IsConnected = isConnected,
            Attempts = attempts,
            VisualMap = FormatGridForDebug(grid)
        });
    }

    /// <summary>
    /// Завантажує карту з текстового файлу-шаблону
    /// </summary>
    [HttpGet("from-file")]
    public IActionResult LoadFromFile(string filePath = "Maps/map1.txt")
    {
        try
        {
            var grid = MapGenerator.LoadTopologyFromFile(filePath);
            return Ok(new
            {
                FilePath = filePath,
                Width = grid.GetLength(0),
                Height = grid.GetLength(1),
                VisualMap = FormatGridForDebug(grid)
            });
        }
        catch (FileNotFoundException ex)
        {
            return NotFound(new { Message = ex.Message });
        }
    }

    [HttpPost("test-shortest-path")]
public IActionResult TestShortestPath(
    int width = 10,
    int height = 10,
    int mountains = 4,
    int swamps = 3,
    int rivers = 2,
    int? maxPathCost = null)
{
    var start = new Coordinate(0, 0);
    var end = new Coordinate(width - 1, height - 1);

    var dummyUnits = new List<Unit>
    {
        new() { XPosition = start.X, YPosition = start.Y },
        new() { XPosition = end.X, YPosition = end.Y }
    };

    int[,] grid;
    int attempts = 0;

    do
    {
        grid = MapGenerator.GenerateRandomTopology(width, height, mountains, swamps, rivers, dummyUnits);
        attempts++;
    } while (!MapGenerator.IsMapValid(grid, start, end, maxPathCost: maxPathCost) && attempts < 100);

    var pathResult = MapGenerator.FindShortestPath(grid, start, end);

    return Ok(new
    {
        Width = width,
        Height = height,
        Attempts = attempts,
        IsReachable = pathResult.IsReachable,
        TotalCost = pathResult.TotalCost,
        StepsCount = pathResult.Path.Count,
        MapWithPath = FormatGridWithPath(grid, pathResult.Path, start, end)
    });
}

[HttpGet("shortest-path-from-file")]
public IActionResult GetShortestPathFromFile(string filePath = "Maps/map1.txt")
{
    try
    {
        var grid = MapGenerator.LoadTopologyFromFile(filePath);
        int width = grid.GetLength(0);
        int height = grid.GetLength(1);

        var start = new Coordinate(0, 0);
        var end = new Coordinate(width - 1, height - 1);

        var pathResult = MapGenerator.FindShortestPath(grid, start, end);

        return Ok(new
        {
            FilePath = filePath,
            Width = width,
            Height = height,
            IsReachable = pathResult.IsReachable,
            TotalCost = pathResult.TotalCost,
            StepsCount = pathResult.Path.Count,
            MapWithPath = FormatGridWithPath(grid, pathResult.Path, start, end)
        });
    }
    catch (FileNotFoundException ex)
    {
        return NotFound(new { Message = ex.Message });
    }
}

private static string[] FormatGridWithPath(
    int[,] grid,
    List<Coordinate> path,
    Coordinate start,
    Coordinate end)
{
    int width = grid.GetLength(0);
    int height = grid.GetLength(1);
    var pathSet = path.ToHashSet();
    var rows = new string[height];

    for (int y = 0; y < height; y++)
    {
        var chars = new char[width];
        for (int x = 0; x < width; x++)
        {
            var current = new Coordinate(x, y);
            if (current.Equals(start))
            {
                chars[x] = 'A';
            }
            else if (current.Equals(end))
            {
                chars[x] = 'B';
            }
            else if (pathSet.Contains(current))
            {
                chars[x] = '*';
            }
            else
            {
                chars[x] = grid[x, y] switch
                {
                    >= 1000 => '#',
                    3 => 'S',
                    _ => '.'
                };
            }
        }
        rows[y] = new string(chars);
    }

    return rows;
}
    /// <summary>
    /// Переводить двовимірний масив у зручний для перегляду в Swagger текстовий вигляд
    /// </summary>
    private static string[] FormatGridForDebug(int[,] grid)
    {
        int width = grid.GetLength(0);
        int height = grid.GetLength(1);
        var rows = new string[height];

        for (int y = 0; y < height; y++)
        {
            var chars = new char[width];
            for (int x = 0; x < width; x++)
            {
                chars[x] = grid[x, y] switch
                {
                    >= 1000 => '#', // річка / стіна
                    3 => 'S',       // болото
                    _ => '.'        // земля / гора (1)
                };
            }
            rows[y] = new string(chars);
        }

        return rows;
    }
}