/************************************************
 * @파일명 : cyberConsultantSrch.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 7. 오전 11:20:53
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 수정 : 2022. 6. 14. Cha.Yoon.Hee 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    var dmSearch = app.lookup("dmSearch");
    
    if(voInitValue){
        console.log('onBodyLoad', voInitValue);
        
        // 데이터 맵 초기화 (dmSearch) - 해당 팝업 Caller 의 initValue 조회후 설정합니다.
        app.lookup('dmSearch').setValue("OGDP_DEPT_CD", voInitValue.deptCd);
        
        if (voInitValue.menuRoute != undefined) {
            
            dmSearch.setValue("MENU_ROUTE", voInitValue.menuRoute);
            
        }
        
        if (voInitValue.workYmd != undefined) {
            app.lookup("dmSearch").setValue("WORK_YMD", voInitValue.workYmd);  
        }
        
        // 화면 구성시 필요한 데이터 조회
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                var dmSearch = app.lookup('dmSearch');
                
                var untTaskwkSeCd = dmSearch.getValue("UNT_TASKWK_SE_CD");
                if (ValueUtil.isNull(untTaskwkSeCd)) {
                    dmSearch.setValue("UNT_TASKWK_SE_CD", "U11");
                }
                
                doList();
            }
        });
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //util.Control.redraw(app, paCtlId);
    }
}



/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    
    app.close();
}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){
    var btnSelect = e.control;
    
    var objGrd = app.lookup("grdList");
    var rowCnt = objGrd.getRowCount();
    if (rowCnt == 0 || objGrd.getSelectedRow() == null) {
        util.Msg.alert(app, "선택된 상담원이 없습니다.");
        return;   
    }
    
    var vnRowData = objGrd.getSelectedRow().getRowData();
    console.log(vnRowData);
//    app.close(vnRowData);
    
    var dmReturn = app.lookup("dmReturn");
    dmReturn.build(vnRowData);
    
    app.getHost().returnValue = dmReturn;
    app.close();
}

/*
 * 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){
    var btnReset = e.control;
    
    util.DataMap.reset(app, "dmPage");
    
    // 검색 InputBox 초기화
    app.lookup('ipbEmpNo').value = "";
    app.lookup('ipbFlnm').value = "";
    
    // 필터 초기화
    //util.Grid.clearFilter(app, "grdList");
    
    util.Control.redraw(app, "grpSearch");
    util.DataSet.clear(app, "dsList");
    
    doList();
}

/*
 * 버튼(btnSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup('dmSearch');
    
    // Validation Check
    var validate = checkValidation(dmSearch);
    if (validate.result == false) {
        util.Msg.alert(app, validate.message);
        return;
    }

    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    doList();
    
    // 필터링 설정
//    var empNoVal = dmSearch.getValue("EMP_NO");
//    var flnmVal = dmSearch.getValue("FLNM");
//    
//    var psCondition = "";
//    
//    if (!ValueUtil.isNull(empNoVal) && !ValueUtil.isNull(flnmVal)) {
//        psCondition = "USER_ID *= '"  + empNoVal + "' && FLNM *= '" + flnmVal + "'";   
//    } else {
//        if (ValueUtil.isNull(empNoVal)) {
//            psCondition = "FLNM *= '" + flnmVal + "'";
//        } else if (ValueUtil.isNull(flnmVal)) {
//            psCondition = "USER_ID *= '" + empNoVal + "'";
//        }
//    }
//    
//    util.Grid.setFilter(app, "grdList", psCondition);
}

/**
 * Validation 체크
 * 
 * @param map - 체크할 검색조건
 */
function checkValidation(/* cpr.data.DataMap */ map) {
    var retObj = {
        result: true,
        message: "정상적으로 처리되었습니다."
    };
    
    var empNoVal = map.getValue("EMP_NO");
    var flnmVal = map.getValue("FLNM");
    
    if (ValueUtil.isNull(empNoVal) && ValueUtil.isNull(flnmVal)) {
        retObj.result = false;
        retObj.message = "사원번호 또는 이름을 입력하세요.";
        return retObj;
    }
    
    return retObj;
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
    var comPageIndex = e.control;
    
    doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var vnSelectedRow = grdList.getSelectedRow();
    if (vnSelectedRow == null) {
        
        util.Msg.alert(app, "선택된 상담원이 없습니다.");
        return;
        
    }
    
    var vnRowData = grdList.getSelectedRow().getRowData();
    console.log(vnRowData);
//    app.close(vnRowData);
    
    var dmReturn = app.lookup("dmReturn");
    dmReturn.build(vnRowData);
    
    app.getHost().returnValue = dmReturn;
    app.close();
}
