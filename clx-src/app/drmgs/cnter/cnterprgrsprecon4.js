/************************************************
 * @파일명 : cnterprgrsprecon.js
 * @프로그램명 :  
 * @작성자 : Kim MyeongHee
 * @작성일자: 2022. 6. 16. 오전 11:04:12
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *- 디자인 : Kim MyeongHee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
var instType   = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD");  //기관유형

var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");

var oTap1 = ""; // 탭index
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    if(oTap1 == null || oTap1 == ""){
        oTap1 = "0";
    }
    //조회 서브미션 호출
    if(oTap1 == "0"){
        //조회 서브미션 호출 시도센터현황_종사자
        util.Submit.send(app, "subEnfsnList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grpData"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        });    
        
    }else if(oTap1 == "1"){
        //조회 서브미션 호출 시도센터현황_국가자격증
        util.Submit.send(app, "subEnfsnNtnCerti", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grpData"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        });  
          
    }else if(oTap1 == "2"){
        //조회 서브미션 호출 시도센터현황_민간자격증
        util.Submit.send(app, "subPrvateCerti", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grpData"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        });           
        
    }else if(oTap1 == "3"){
        //조회 서브미션 호출 시도센터현황_양성교육
        util.Submit.send(app, "subTrnngEdu", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grpData"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }); 
        
    }
}

/**
 * 데이터 저장
 */
function doSave(){
    
//  // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//  if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//  
//  // 그리드 내 컬럼 유효성 체크
//  if (!util.validate(app, "grdId")) return false;
//  
//  // 저장 서브미션 호출
//  util.Submit.send(app, "subSave", function(pbSuccess){
//      if(pbSuccess){
//          doList("save");
//      }
//  });
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
               
    }, initValue);   
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            util.Submit.send(app, "subRegion", function(pbSuccess) {
                if(pbSuccess){
                    var dmSearch = app.lookup("dmSearch");
                    dmSearch.setValue("SIDO_GUBN", "SIGUNGU");
                    var cmb2 = app.lookup("cmb2");
                    cmb2.value = "";   
                    var cmb3 = app.lookup("cmb3");
                    cmb3.value = ""; 
                    app.lookup("cmb1").value = untTaskwk;
                    app.lookup("rdb1").value = -1;
                    app.lookup("rdb2").value = -1;

                    dmSearch.setValue("STR_DT", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
                    dmSearch.setValue("END_DT", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
                    filterSet(app.lookup("dsRegion2"), "SGG_CD", " ");
                    doList();
                }
            });
        }
    });
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
        
    util.DataMap.reset(app, "dmSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){
    var comSearchInput1 = e.control;
    
    var initValue = {
        LINK_UNT_TASKWK_SE_CD  : untTaskwkSeCd
    } 
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO"));   //담당기관번호
            dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM"));   //담당기관명
            util.Control.redraw(app, "grpSearch");
        }

    }, initValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    var comBtnSearch1 = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    var dmSearch = app.lookup("dmSearch");
    dmSearch.clear();
    dmSearch.setValue("SIDO_GUBN", "SIGUNGU");
    var cmb2 = app.lookup("cmb2");
    cmb2.value = "";   
    var cmb3 = app.lookup("cmb3");
    cmb3.value = ""; 
    app.lookup("cmb1").value = untTaskwk;
    app.lookup("rdb1").value = -1;
    app.lookup("rdb2").value = -1;

    dmSearch.setValue("STR_DT", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    dmSearch.setValue("END_DT", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    filterSet(app.lookup("dsRegion2"), "SGG_CD", " ");
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){
    var cmb2 = e.control;
    var cmb3 = app.lookup("cmb3");
    var dsRegion2 = app.lookup("dsRegion2");
    cmb3.value = "";
    dsRegion2.setFilter("CTPV_SE_CD == '" + cmb2.value + "'");
}

/*
 * dataSet에 setFilter
 */
function filterSet(dataSet, strColumn, strFilter){
    dataSet.setFilter(strColumn + " == '" + strFilter + "'");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput2Search2(e){
    var comSearchInput2 = e.control;
    var initValue = {
        LINK_UNT_TASKWK_SE_CD  : untTaskwkSeCd
    } 
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO"));   //담당기관번호
            dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM"));   //담당기관명
            util.Control.redraw(app, "grpSearch");
        }
    }, initValue);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange2(e){
    var cmb2 = e.control;
    var cmb3 = app.lookup("cmb3");    
    
    cmb3.value = "";    
    var dsRegion2 = app.lookup("dsRegion2");
    filterSet(dsRegion2, "CTPV_SE_CD", cmb2.value);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab1SelectionChange(e){
    var tab1 = e.control;
    oTap1 = app.lookup("tab1").getSelectedTabItem().itemIndex;
    doList();
}
