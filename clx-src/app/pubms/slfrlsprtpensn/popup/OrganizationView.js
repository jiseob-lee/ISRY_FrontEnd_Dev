/************************************************
 * @파일명 : OrganizationView.js
 * @프로그램명 :  
 * @작성자 : Gyu.Ha.Baek
 * @작성일자: 2023. 09. 01. 오후 18:37:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2023-09-04, Gyu.Ha.Baek] PRE 반영
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    var cmb1 = app.lookup("cmb1");
    cmb1.value = "";    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (pbSuccess) {
            var cmb2 = app.lookup("cmb2");            
            cmb2.value = "U04";
            cmb2.readOnly = true;
            doList();
        }
        
    });
}

function doList(){
    
    var dmListParam = app.lookup("dmSearch");    
    if (
        (dmListParam.getValue("orgType") == null || dmListParam.getValue("orgType") == "") &&
        (dmListParam.getValue("unitSystem") == null || dmListParam.getValue("unitSystem") == "") &&
        (dmListParam.getValue("orgName") == null || dmListParam.getValue("orgName") == "")
    ) {
        util.Msg.alert(app, "검색 값이 없습니다.");
        return;
    }
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
//            util.Msg.notify(app, "INF-M001");
            util.Control.redraw(app, "grpData");
        }
    });
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(/* cpr.events.CGridMouseEvent */ e){
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    
    var dsOrganization = app.lookup("dsOrganization");
    
    var orgCode = dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("INST_NO");
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1_3", "기관 상세 조회", 940, 760, function(e) {
        
        var dialog = e.control;
        
    }, {"orgCode" : orgCode});
        
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;    
    doList();    
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpb1Keydown(e){
    var ipb1 = e.control;
    
    if (e.keyCode == 13) {
        
        var dmListParam = app.lookup("dmSearch");
        
        if (
            (dmListParam.getValue("orgType") == null || dmListParam.getValue("orgType") == "") &&
            (dmListParam.getValue("unitSystem") == null || dmListParam.getValue("unitSystem") == "") &&
            (dmListParam.getValue("orgName") == null || dmListParam.getValue("orgName") == "")
        ) {
            util.Msg.alert(app, "검색 값이 없습니다.");
            return;
        }
        
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.notify(app, "INF-M001");
            }
        });
    }
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click2(e){
    var btn8 = e.control;
    app.close();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick2(e){
    var btnSave = e.control;    
    var grd1 = app.lookup("grdList");
    if(grd1.getSelectedRowIndex() != -1){
        
        var row = grd1.getSelectedRow().getRowData();        
        var dmReturn = app.lookup("dmReturn");
        dmReturn.build(row);        
        app.getHost().returnValue = dmReturn;        
        app.close();
        
    }else{
        
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return false;
            
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;    
    util.DataMap.reset(app, "dmSearch");
    var cmb2 = app.lookup("cmb2");            
    cmb2.value = "U04";
    cmb2.readOnly = true;
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;    
    doList();
}
