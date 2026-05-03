/************************************************
 * @파일명 : statusByCharacteristic.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 3. 3. 오후 2:51:38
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
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        app.lookup("cmb1").focus();
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 사업연도와 서비스실행사업에 따른 기관 콤보데이터 필터설정
 */
function setCmbInstFilter() {
    var cmb3 = app.lookup("cmb3");
    var cmb1 = app.lookup("cmb1").value;
    var voDsOperInst = app.lookup("dsInst");
    
    if (cmb3.getItemCount() == 1) {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            row.setValue("FILTER", 'Y')
        });
    } else if (cmb1 == '') {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            
            row.setValue("FILTER", 'N');
        });
    } else {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            var yrFilter = false;
            var bizYrArr = row.getValue("BIZ_YR").split('|');
            
            for (var idx = 1; idx < bizYrArr.length; idx++) {
                var bizYr = bizYrArr[idx];
                if (bizYr == cmb1 || cmb1 == '')
                    yrFilter = true;
            }
            
            if (yrFilter)
                row.setValue("FILTER", 'Y');
            else
                row.setValue("FILTER", 'N');
        });
    }
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.findItem({
            value: cmb3.value
        }))
    cmb3.selectItem(0);
    app.lookup("cmb2").getItems().forEach(function(each){
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            if(app.lookup("cmb3").getItemCount() > 1){
                app.lookup("cmb3").addItem(new cpr.controls.Item("전체", ""));
            }
            // 검색조건 초기설정
            onBtnResetClick(e);
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
    
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmb1");
    if (!ValueUtil.isNull(cmbBizYr.getItemByValue(moment().year())))
        cmbBizYr.selectItemByValue(moment().year());
    app.lookup("cmnDaterangePicker1").startDate = moment().subtract(1, 'months').format("YYYYMMDD");
    if (app.lookup("cmb3").getItemCount() == 2){
        app.lookup("cmb3").selectItem(1);
    }else{
        app.lookup("cmb3").selectItem(0);
    }
    
    app.lookup("dsList").clear();
    util.Control.redraw(app, "grpSearch");
    app.lookup("cmb1").focus();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange( /* cpr.events.CSelectionEvent */ e) {
    setCmbInstFilter();
    var cmb2 = app.lookup("cmb2");
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else if (!cmb2.findItem({
            value: cmb2.value
        }))
    cmb2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
    var cmb2 = app.lookup("cmb2");
    
    setCmbInstFilter();
    
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else if (!cmb2.findItem({
            value: cmb2.value
        }))
    cmb2.selectItem(0);
}
