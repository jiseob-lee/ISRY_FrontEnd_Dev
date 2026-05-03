/************************************************
 * @파일명 : bbsmcrDetail_2.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 18. 오후 5:04:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-10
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

    var voInitValue = app.getHostProperty("initValue");
    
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



/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.CheckBox
     */
    var cbx1 = e.control;
    
    if(app.lookup("cbx1").value == "true"){
        if(app.lookup("rdb1").value == null){
            app.lookup("rdb1").putValue("value1");    
        }
        
    } else {
        app.lookup("rdb1").putValue();
    }
}


/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdb1 = e.control;
    
    
}
