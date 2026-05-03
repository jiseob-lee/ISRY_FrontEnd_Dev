/************************************************
 * @파일명 : 기본팝업_탭.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 12:25:28
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var mnSelectTabId = 1; //최초 선택된 탭
var maStepTabId = [[1,2,3], [4], [5], [6], [7]]; // step에 따른 탭 ID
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
exports.doSave = doSave;

/**
 * 해당 Item ID로 탭 아이템을 선택합니다.
 * @param {Number} pnTabItemId 
 */
function setSelectTabItem(pnTabItemId){
        
    if(ValueUtil.isNull(pnTabItemId)) return false;
    
    util.Tab.setSelectedTabItemById(app, "tabContents", pnTabItemId);
    mnSelectTabId = pnTabItemId;
}
exports.setSelectTabItem = setSelectTabItem;

/**
 * 현재 선택된 탭 아이템을 반환합니다.
 */
function getSelectTabItem(){
        
    return util.Tab.getSelectedId(app, "tabContents");        
}
exports.getSelectTabItem = getSelectTabItem;

/**
 * 디테일 데이터를 셋팅합니다.
 * @param {String} psKey 조회용 key 값
 */
function setData(psKey){
   
   //TODO Key 값으로 서버에서 데이터를 조회해서 dmParam으로 데이터를 받는다.
   
   // 임시로 데이터 가져와서 필터 후 데이터를 build합니다.
   util.Submit.send(app, "subTestList", function(){
       var voDsDtlList = app.lookup("dsDtlList");
       var voDmParam = app.lookup("dmParam");       
       var voKeyRow = voDsDtlList.findFirstRow("column3 == '" + psKey + "'");
          
       if(voKeyRow){         
          voDmParam.build(voKeyRow.getRowData());         
       } else {           
          voDmParam.clear(); 
       }  
            
       util.Control.redraw(app, "tabContents");     
   });
}
exports.setData = setData;

//=================================================================================
// [Control Event Function]
//=================================================================================

 //TODO 상세화면 입력 조건 로직을 작성합니다.

/*
 * 사용자 정의 컨트롤에서 stepItem-click 이벤트 발생 시 호출.
 * 스텝 아이템 클릭 이벤트
 */
function onCmniconstepprogress1StepItemClick(/* cpr.events.CAppEvent */ e){
    /**
     * @type udc.cmn.cmnStepProgress
     */
    var cmniconstepprogress1 = e.control;
    
    var vnStepIdx = e.userData["stepIndex"];
    var vsStepVal = e.userData["stepValue"];
    var vcTabCont = app.lookup("tabContents");
    
    if(mnSelectTabId != vnStepIdx){
        mnSelectTabId = vnStepIdx;
        app.lookup("cmnStepProgress").step = vnStepIdx;
        var vaSeltStepTabId = maStepTabId[vnStepIdx-1];
        
        vcTabCont.getTabItems().forEach(function(tabItem){
        	tabItem.visible = false;
        });
        
        vaSeltStepTabId.forEach(function(tabId){
        	 vcTabCont.getTabItemByID(tabId).visible = true;
        });
        
        util.Tab.setSelectedTabItemById(app, "tabContents", vaSeltStepTabId[0]);       
    }
}


