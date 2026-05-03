/************************************************
 * @파일명 : modifiedSample.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 7. 7. 오후 1:14:04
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

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    
    /*공통 서비스 호출 (공통코드, 현재일자)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            
            // 검색조건 콤보박스 기본값 설정
            app.lookup("cmbSearch").selectItem(0);
            
            /* 
             * onLoad 서브미션에서 화면 구성에 필요한 정보 조회를 완료 한 후
             * 현재 여가부 프로젝트에서는 화면로드시 데이터 조회가 기본동작이기 때문에
             * util.ComUdcBtn.dispatchEvent api를 사용하여 조회버튼을 클릭하는 동작을 수행합니다.
             * 
             * 실제 사용자가 조회버튼을 클릭하여 조회할 경우 유효성, 권한 등을 체크하는 로직이 존재할 수 있기 때문에
             * 접근권한이 불가능한 데이터에 접근할 수 있기때문에 해당이벤트에서 조회를 위한 subList 서브미션을
             * 통신하는 행동은 예기치 않은 오류를 발생시킬 수 있습니다.
             * 조회버튼 클릭이벤트를 dispatch하여 search 이벤트에 등록된 로직을 처리합니다.
             * 
             */       
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    /*
     * 현재 여가부 프로젝트에서는 시스템 alert, confirm을 사용하지 않고
     * 다이얼로그로 오픈된 alert, confirm을 사용하고 있기 때문에 시스템 이벤트를 묶어둘 수 없습니다.
     * 따라서 callback 함수로 처리해야 하며 공통으로 생성된 util.Msg.alert, util.Msg.confirm을 사용합니다. 
     */
    
    /*
     * 그리드 변경사항 체크
     * 데이터 변경내역이 존재할경우 "변경사항이 반영되지 않았습니다. 계속 하시겠습니까?" 출력
     * return 값으로 변경사항 유무(true, false)를 반환합니다.
     */     
    var vbIsGridModified = util.Grid.isModified(app, "grdList", "CRM", function(){
        // 변경사항이 있고 확인버튼을통해 처리할 경우 okCallBackFuntion 처리
        searchList();
    });
    
    // 프리폼 변경사항 체크 
    var vbIsFreeModified = util.FreeForm.isModified(app, "grpFreeForm", "CRM", function(){        
        searchList();
    });
    
    // 변경내역이 없으면 유효성 체크 및 조회동작 처리
    if(!vbIsGridModified && !vbIsFreeModified){
       searchList();
    }       
}

/**
 * 조회조건 유효성 체크 및 조회동작
 */
function searchList(){
    
    // 그리드 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
       
    // doList로 목록을 조회한다고 가정합니다.
    util.Msg.alert(app, "doList(목록조회)");
    app.lookup("dsGrid").revert();
    app.lookup("dsFreeForm").revert();
    
    // 데이터 변경시 프리폼 영역 그리기 동작을 위한 redraw 적용 
    app.lookup("grpCont").redraw();
  
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    /*
     * 데이터 변경내역이 존재하지 않을 경우 "변경된 내역이 없습니다." 출력
     * return 값으로 변경사항 유무(true, false)를 반환합니다.
     */    
    if(!util.Grid.isModified(app, "grdList", "MSG")) return false;
    
    // 저장 그리드 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    
    // doSave로 목록을 저장한다고 가정합니다.
    util.Msg.alert(app, "doSave(목록저장)");
    app.lookup("dsGrid").revert();
}

/*
 * "프리폼 저장" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(e){
    var btnSave2 = e.control;
    
    /*
     * 데이터 변경내역이 존재하지 않을 경우 "변경된 내역이 없습니다." 출력
     * return 값으로 변경사항 유무(true, false)를 반환합니다.
     */    
    if(!util.FreeForm.isModified(app, "grpFreeForm", "MSG")) return false;
    
    // 저장 그리드 유효성 체크
    if (!util.validate(app, "grpFreeForm")) return false;
    
    // doSave로 목록을 저장한다고 가정합니다.
    util.Msg.alert(app, "doSave(목록저장)");    
    app.lookup("dsFreeForm").revert();
    app.lookup("grpFreeForm").redraw();
}
