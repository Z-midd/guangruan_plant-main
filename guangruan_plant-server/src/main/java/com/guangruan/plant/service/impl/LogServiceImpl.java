package com.guangruan.plant.service.impl;

import com.guangruan.plant.entity.LoginLog;
import com.guangruan.plant.entity.OperationLogEntity;
import com.guangruan.plant.mapper.LoginLogMapper;
import com.guangruan.plant.mapper.OperationLogMapper;
import com.guangruan.plant.service.LogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class LogServiceImpl implements LogService {

    private final LoginLogMapper loginLogMapper;
    private final OperationLogMapper operationLogMapper;

    @Override
    @Async
    public void saveLoginLog(LoginLog loginLog) {
        try {
            loginLogMapper.insert(loginLog);
        } catch (Exception e) {
            log.error("保存登录日志失败", e);
        }
    }

    @Override
    @Async
    public void saveOperationLog(OperationLogEntity operationLog) {
        try {
            operationLogMapper.insert(operationLog);
        } catch (Exception e) {
            log.error("保存操作日志失败", e);
        }
    }
}
