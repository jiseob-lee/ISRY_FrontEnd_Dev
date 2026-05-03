/************************************************
 * @파일명 : mngSemesterPop.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 3. 4. 오후 4:36:31
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

var util = createCommonUtil();
var isSave = false;

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        app.lookup("grpData").redraw();
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(psStatus) {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            var msg = app.lookup("subSave").getMetadata("msg");
            
            util.Msg.alert(app, msg);
            
            if (msg == '저장되었습니다.' || msg == '수정되었습니다.') {
                isSave = true;
                app.close(isSave);
            }
        }
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "UPDATE"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    voDmDtlParam.build(poData);
    
    if (psType == "CREATE") {
        
        voDsList.clear();
        voDsList.insertRowData(0, true, poData);
        
        var cmbBizYr = app.lookup("cmb1");
        if (cmbBizYr.getItemByValue(moment().year()))
            cmbBizYr.selectItemByValue(moment().year());
        if (app.lookup("cmb2").getItemCount() == 2)
            app.lookup("cmb2").selectItem(1);
        if (app.lookup("cmb3").getItemCount() == 2)
            app.lookup("cmb3").selectItem(1);
        app.lookup("cmb4").selectItemByValue('Y');
        app.lookup("nbe1").value = 1;
        app.lookup("cmnDaterangePicker1").startDate = moment().format("YYYYMMDD");
        app.lookup("cmnDaterangePicker1").endDate = moment().add(3, 'months').format("YYYYMMDD");
        
        app.lookup("cmb1").focus();
        
        util.Control.redraw(app, "grpData");
    } else {
        doList();
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    
    isSave = false;
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            if (voInitValue) {
                
                /*
                 * 전달받은 initValue를 처리합니다.
                 * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
                 */
                setDtlData(voInitValue.type, voInitValue.param);
                
                //util.Control.redraw(app, "grpData");
            }
        }
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
    // 입력 프리폼 유효성 체크
    if (!util.validate(app, "grpData")) return false;
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        doSave();
    }, function() {}, "저장확인");
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    app.close(isSave);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange( /* cpr.events.CSelectionEvent */ e) {
    var cmb2 = app.lookup("cmb2")
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else
        cmb2.selectItem(0);
}