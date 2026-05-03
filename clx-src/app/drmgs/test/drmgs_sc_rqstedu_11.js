/************************************************
 * @파일명 : drmgs_sc_rqstedu_10.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 4. 21. 오후 4:24:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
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

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 * 해당 Item ID로 탭 아이템을 선택합니다.
 * @param {Number} pnTabItemId 
 */
function selectTabItem(pnTabItemId){
    
    var vcTabCont = app.lookup("tabContents");
    var voUpdItem = vcTabCont.getTabItemByID(pnTabItemId);
    
    if(ValueUtil.isNull(voUpdItem)) return;
    
    // 선택된 탭에 따라 플로팅 시킬 버튼 그룹을 변경한다.
    if(pnTabItemId == 1){
        // 상세정보 버튼 그룹       
        app.lookup("appheader").floatBoxIds = "grpDtlFltBtns";
    } else {
        // 수정 버튼 그룹       
        app.lookup("appheader").floatBoxIds = "grpUpdFltBtns";
    }
    
    vcTabCont.setSelectedTabItem(voUpdItem);    
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    app.lookup("cmb1").selectItem(0);
    app.lookup("cmb2").selectItem(0);

    var voInitValue = app.getHostProperty("initValue");
    
    // 최초 작성인 경우 아래 코드로 팝업 호출
//    util.Dialog.open(app, "app/drmgs/drmgs_sc_rqstedu_11", "교육청 재개입 조치결과 등록", 940, 760, function(){}, {mode:"add"});
    if(voInitValue["mode"]=="add"){
        app.lookup("btnDtlSave").visible = true;
        app.lookup("btnDtlUpdate").visible = false;
    }
    // 등록된 문서를 열람했을 경우 아래 코드로 팝업 호출
//    util.Dialog.open(app, "app/drmgs/drmgs_sc_rqstedu_11", "교육청 재개입 조치결과 수정", 940, 760, function(){}, {mode:"modi"});    
    else {
        app.lookup("btnDtlSave").visible = false;
        app.lookup("btnDtlUpdate").visible = true;
    }
    
    if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        util.Control.redraw(app, paCtlId);
    }
}



/*
 * "수정" 버튼(btnNew2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnNew2Click(/* cpr.events.CMouseEvent */ e){
        
    selectTabItem(2);
}


/*
 * "취소" 버튼(btnRestore7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestore7Click(/* cpr.events.CMouseEvent */ e){
    
    selectTabItem(1);
}

