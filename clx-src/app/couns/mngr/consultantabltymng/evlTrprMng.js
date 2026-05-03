/************************************************
 * @파일명 : evlTrprMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 2:58:22
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-15
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	var dmSearch = app.lookup("dmSearch");    
    dmSearch.setValue("RLVT_YR", app.lookup("cmb1").value);         // 해당년도    
    dmSearch.setValue("EVL_GROUP_SE_CD", app.lookup("cmb2").value); // 그룹선택
    dmSearch.setValue("EVL_TME_SE_CD", app.lookup("cmb3").value);   // 회차선택
    
    //조회 서브미션 호출
    util.Submit.send(app, "subEvlTrprMngList", function(pbSuccess){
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
	
	app.lookup("cmb1").value = moment().format('YYYY');    
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-5, "year").format('YYYY'),moment().add(-5, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-4, "year").format('YYYY'),moment().add(-4, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-3, "year").format('YYYY'),moment().add(-3, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-2, "year").format('YYYY'),moment().add(-2, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-1, "year").format('YYYY'),moment().add(-1, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().format('YYYY'),moment().format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(1, "year").format('YYYY'),moment().add(1, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(2, "year").format('YYYY'),moment().add(2, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(3, "year").format('YYYY'),moment().add(3, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(4, "year").format('YYYY'),moment().add(4, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(5, "year").format('YYYY'),moment().add(5, "year").format('YYYY')));
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
	
}

/*
 * "대상자 관리" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 대상자관리
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    var objGrd    = app.lookup("grdList");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    var initValue = {
        mode:"U"
       , RLVT_YR          : app.lookup("dsEvlTrprMngList").getValue(oRow, "RLVT_YR")
       , EVL_GROUP_SE_CD  : app.lookup("dsEvlTrprMngList").getValue(oRow, "EVL_GROUP_SE_CD")
       , EVL_TME_SE_CD    : app.lookup("dsEvlTrprMngList").getValue(oRow, "EVL_TME_SE_CD")
       , EVFO_MNG_SN      : app.lookup("dsEvlTrprMngList").getValue(oRow, "EVFO_MNG_SN")
    }
    
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlTrprSlctn", "평가대상자 선정", 400, 500, function(){        
    }, initValue);
}


/*
 * "매칭하기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    console.log("매칭 ::::::::" + app.lookup("btn2").value);
    
    var objGrd    = app.lookup("grdList");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    var initValue = {
        mode:"U"
       , RLVT_YR          : app.lookup("dsEvlTrprMngList").getValue(oRow, "RLVT_YR")
       , EVL_GROUP_SE_CD  : app.lookup("dsEvlTrprMngList").getValue(oRow, "EVL_GROUP_SE_CD")
       , EVL_TME_SE_CD    : app.lookup("dsEvlTrprMngList").getValue(oRow, "EVL_TME_SE_CD")
       , EVFO_MNG_SN      : app.lookup("dsEvlTrprMngList").getValue(oRow, "EVFO_MNG_SN")
    }
    
    if(app.lookup("btn2").value == "매칭하기1"){
        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlTrprMthg_mngr", "평가자-평가대상자 매칭", 940, 400, function(){
        }, initValue);
    } else if (app.lookup("btn2").value == "매칭하기2"){
        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlTrprMthg_constt", "평가자-평가대상자 매칭", 940, 760, function(){
            
        });
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 * 조회버튼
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
    
    dmSearch.reset();
    dmSearch.setValue("RLVT_YR", moment().format("YYYY"));
    
    util.Control.redraw(app, "grpSearch");
}
