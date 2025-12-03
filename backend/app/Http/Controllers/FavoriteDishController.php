<?php

namespace App\Http\Controllers;

use App\Models\FavoriteDish;
use Illuminate\Http\Request;

class FavoriteDishController extends Controller
{
    public function index(Request $request)
    {
        $dishes = $request->user()
            ->favoriteDishes()
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($dishes);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'      => 'required|string|max:255',
            'type'      => 'required|string|max:255',
            'image_url' => 'nullable|url',
        ]);

        $dish = FavoriteDish::create([
            'user_id'   => $request->user()->id,
            'name'      => $request->name,
            'type'      => $request->type,
            'image_url' => $request->image_url,
        ]);

        return response()->json([
            'message' => 'Platillo favorito agregado',
            'dish'    => $dish,
        ], 201);
    }

    public function destroy(Request $request, $id)
    {
        $dish = FavoriteDish::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (! $dish) {
            return response()->json([
                'message' => 'Platillo no encontrado',
            ], 404);
        }

        $dish->delete();

        return response()->json([
            'message' => 'Platillo eliminado',
        ]);
    }
}
