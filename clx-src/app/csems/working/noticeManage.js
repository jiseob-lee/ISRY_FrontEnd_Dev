/************************************************
 * @파일명 : csems_sc_sup_02_p.js
 * @프로그램명 :  
 * @작성자 : Bae.Hong.Seob
 * @작성일자: 2022. 2. 25. 오후 4:39:58
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ"; // step에 따른 탭 상태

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
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 화면 구성시 필요한 데이터 조회
//    util.Submit.send(app, "subOnload", function(pbSuccess){
//        if(pbSuccess){
//            
//        }
//    });
    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (e.property == "type") {
        if (e.newValue == "READ") {
            setDtlCrud("READ");
        } else if (e.newValue == "CREATE") {
            setDtlCrud("CREATE");
        }
    } else if (e.property == "data") {
        app.lookup("dmDefInfo").build(e.newValue);
    }
    onCalBrthYmdValueChange();
}
