package com.guangruan.plant.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.guangruan.plant.entity.Article;
import com.guangruan.plant.mapper.ArticleMapper;
import com.guangruan.plant.service.ArticleService;
import org.springframework.stereotype.Service;

@Service
public class ArticleServiceImpl extends ServiceImpl<ArticleMapper, Article> implements ArticleService {
}
